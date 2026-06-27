import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Table from '../../components/ui/Table.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ErrorBanner from '../../components/ui/ErrorBanner.jsx';
import Loader from '../../components/ui/Loader.jsx';
import ProjectForm from './ProjectForm.jsx';
import { projectApi } from '../../api/projectApi.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { formatDate } from '../../utils/formatDate.js';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null); // ✅ track which row is deleting
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await projectApi.getProjects();
      console.log('PROJECTS RESPONSE:', res);
      setProjects(res.docs ?? res);
    }
    catch (err) { setError(err?.response?.data?.message || err.message || 'Could not load projects'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  // ✅ Delete handler with confirmation
  const handleDelete = async (row) => {
    if (!window.confirm(`Delete "${row.title}"? This cannot be undone.`)) return;
    setDeletingId(row._id);
    try {
      await projectApi.deleteProject(row._id);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Could not delete project');
    } finally {
      setDeletingId(null);
    }
  };

  const columns = useMemo(() => [
    { key: 'title',   header: 'Project',  render: (row) => <Link className="font-black text-primary hover:underline" to={`/projects/${row._id}`}>{row.title}</Link> },
    { key: 'client',  header: 'Client',   render: (row) => row.clientId?.name || '—' },
    { key: 'budget',  header: 'Budget',   render: (row) => formatCurrency(row.budget, row.currency) },
    { key: 'status',  header: 'Status',   render: (row) => <Badge status={row.status}>{row.status}</Badge> },
    { key: 'dates',   header: 'Timeline', render: (row) => `${formatDate(row.startDate)} → ${formatDate(row.endDate)}` },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => { setEditing(row); setModalOpen(true); }}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="danger"
            loading={deletingId === row._id}
            onClick={() => handleDelete(row)}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ], [deletingId]);

  const submit = async (payload) => {
    setSaving(true);
    try {
      if (editing) await projectApi.updateProject(editing._id, payload);
      else await projectApi.createProject(payload);
      setModalOpen(false); setEditing(null); await load();
    } catch (err) { setError(err?.response?.data?.message || err.message || 'Could not save project'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Work"
        title="Projects"
        description="Track budgets, deliverables, status, and timelines for every client project."
        actions={<Button onClick={() => { setEditing(null); setModalOpen(true); }}><Plus size={18}/> Add project</Button>}
      />
      <ErrorBanner message={error} />
      {loading ? <Loader label="Loading projects" /> : <Table columns={columns} data={projects} emptyTitle="No projects yet" />}
      <Modal open={modalOpen} title={editing ? 'Edit project' : 'Add project'} onClose={() => setModalOpen(false)}>
        <ProjectForm defaultValues={editing} loading={saving} onCancel={() => setModalOpen(false)} onSubmit={submit} />
      </Modal>
    </div>
  );
}