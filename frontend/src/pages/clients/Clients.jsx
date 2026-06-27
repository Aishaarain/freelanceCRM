import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Trash2 } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Input, { Select } from '../../components/ui/Input.jsx';
import Table from '../../components/ui/Table.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ErrorBanner from '../../components/ui/ErrorBanner.jsx';
import Loader from '../../components/ui/Loader.jsx';
import ClientForm from './ClientForm.jsx';
import { clientApi } from '../../api/clientApi.js';
import { toArray } from '../../utils/normalize.js';

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null); // ✅ track deleting row
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await clientApi.getClients({ limit: 100, ...(search ? { search } : {}), ...(status ? { status } : {}) });
      setClients(toArray(res));
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Could not load clients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [search, status]);

  // ✅ Delete handler
  const handleDelete = async (row) => {
    if (!window.confirm(`Delete "${row.name}"? This cannot be undone.`)) return;
    setDeletingId(row._id);
    setError('');
    try {
      await clientApi.deleteClient(row._id);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Could not delete client');
    } finally {
      setDeletingId(null);
    }
  };

  const columns = useMemo(() => [
    { key: 'name',      header: 'Client',  render: (row) => <Link className="font-black text-primary hover:underline" to={`/clients/${row._id}`}>{row.name}</Link> },
    { key: 'company',   header: 'Company', render: (row) => row.company || '—' },
    { key: 'email',     header: 'Email' },
    { key: 'status',    header: 'Status',  render: (row) => <Badge status={row.status}>{row.status}</Badge> },
    { key: 'riskScore', header: 'Risk',    render: (row) => <span className="font-black">{row.riskScore || 0}/100</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => { setEditing(row); setModalOpen(true); }}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={deletingId === row._id}
            onClick={() => handleDelete(row)}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ], [deletingId]);

  const handleSubmit = async (payload) => {
    setSaving(true);
    setError('');
    try {
      if (editing) await clientApi.updateClient(editing._id, payload);
      else await clientApi.createClient(payload);
      setModalOpen(false);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Could not save client');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="CRM"
        title="Clients"
        description="Manage client profiles, risk status, contact details, tags, and notes."
        actions={<Button onClick={() => { setEditing(null); setModalOpen(true); }}><Plus size={18} /> Add client</Button>}
      />
      <ErrorBanner message={error} />
      <div className="mb-5 grid gap-3 md:grid-cols-[1fr_220px]">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <Input className="pl-11" placeholder="Search by name, email, or company" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="at-risk">At-risk</option>
        </Select>
      </div>
      {loading ? <Loader label="Loading clients" /> : <Table columns={columns} data={clients} emptyTitle="No clients found" />}
      <Modal open={modalOpen} title={editing ? 'Edit client' : 'Add client'} onClose={() => setModalOpen(false)}>
        <ClientForm defaultValues={editing} loading={saving} onCancel={() => setModalOpen(false)} onSubmit={handleSubmit} />
      </Modal>
    </div>
  );
}