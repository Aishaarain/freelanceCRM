import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bot, BriefcaseBusiness, MessageSquareText, Receipt } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Loader from '../../components/ui/Loader.jsx';
import ErrorBanner from '../../components/ui/ErrorBanner.jsx';
import ProgressRing from '../../components/ui/ProgressRing.jsx';
import { clientApi } from '../../api/clientApi.js';
import { projectApi } from '../../api/projectApi.js';
import { invoiceApi } from '../../api/invoiceApi.js';
import { interactionApi } from '../../api/interactionApi.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { formatDate } from '../../utils/formatDate.js';

export default function ClientDetails() {
  const { id } = useParams();
  const [data, setData] = useState({ client: null, projects: [], invoices: [], interactions: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [client, projects, invoices, interactions] = await Promise.all([
          clientApi.getClient(id),
          projectApi.getProjects({ clientId: id }),
          invoiceApi.getInvoices({ clientId: id }),
          interactionApi.getInteractions({ clientId: id }),
        ]);
        setData({ client, projects, invoices, interactions });
      } catch (err) {
        setError(err?.response?.data?.message || err.message || 'Could not load client');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) return <Loader label="Loading client profile" />;
  const { client, projects, invoices, interactions } = data;
  if (!client) return <ErrorBanner message={error || 'Client not found'} />;

  return (
    <div>
      <PageHeader
        eyebrow="Client profile"
        title={client.name}
        description={client.company || client.email}
        actions={<><Link to="/clients"><Button variant="secondary">Back</Button></Link><Link to="/ai/proposal"><Button><Bot size={18} /> Generate proposal</Button></Link></>}
      />
      <ErrorBanner message={error} />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.4fr]">
        <Card>
          <div className="flex items-start justify-between gap-4">
            <div>
              <Badge status={client.status}>{client.status}</Badge>
              <h2 className="mt-4 text-2xl font-black text-ink">{client.name}</h2>
              <p className="mt-1 text-sm text-muted">{client.email}</p>
              <p className="text-sm text-muted">{client.phone || 'No phone added'}</p>
            </div>
            <ProgressRing value={client.riskScore || 0} />
          </div>
          <div className="mt-6 border-t border-line pt-5">
            <p className="text-sm font-black text-ink">Notes</p>
            <p className="mt-2 text-sm leading-6 text-muted">{client.notes || 'No notes yet.'}</p>
          </div>
          {client.tags?.length ? (
            <div className="mt-5 flex flex-wrap gap-2">
              {client.tags.map((tag) => <span key={tag} className="rounded-full bg-soft px-3 py-1 text-xs font-bold text-primary">#{tag}</span>)}
            </div>
          ) : null}
        </Card>

        <div className="grid gap-6 md:grid-cols-3">
          <Card><BriefcaseBusiness className="text-primary" /><p className="mt-3 text-3xl font-black">{projects.length}</p><p className="text-sm text-muted">Projects</p></Card>
          <Card><Receipt className="text-pink" /><p className="mt-3 text-3xl font-black">{invoices.length}</p><p className="text-sm text-muted">Invoices</p></Card>
          <Card><MessageSquareText className="text-cyan" /><p className="mt-3 text-3xl font-black">{interactions.length}</p><p className="text-sm text-muted">Interactions</p></Card>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-1">
          <h3 className="text-lg font-black text-ink">Projects</h3>
          <div className="mt-4 space-y-3">
            {projects.map((project) => (
              <Link to={`/projects/${project._id}`} key={project._id} className="block rounded-2xl bg-soft p-4 transition hover:bg-primary/5">
                <p className="font-black text-ink">{project.title}</p>
                <p className="text-sm text-muted">{formatCurrency(project.budget, project.currency)}</p>
                <Badge status={project.status}>{project.status}</Badge>
              </Link>
            ))}
            {!projects.length ? <p className="text-sm text-muted">No projects yet.</p> : null}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-black text-ink">Invoices</h3>
          <div className="mt-4 space-y-3">
            {invoices.map((invoice) => (
              <Link to={`/invoices/${invoice._id}`} key={invoice._id} className="flex items-center justify-between rounded-2xl bg-soft p-4">
                <div><p className="font-black text-ink">{invoice.invoiceNumber}</p><p className="text-xs text-muted">Due {formatDate(invoice.dueDate)}</p></div>
                <div className="text-right"><p className="font-black">{formatCurrency(invoice.total)}</p><Badge status={invoice.status}>{invoice.status}</Badge></div>
              </Link>
            ))}
            {!invoices.length ? <p className="text-sm text-muted">No invoices yet.</p> : null}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-black text-ink">Interaction timeline</h3>
          <div className="mt-4 space-y-3">
            {interactions.slice(0, 6).map((item) => (
              <div key={item._id} className="rounded-2xl bg-soft p-4">
                <div className="mb-2 flex items-center justify-between"><Badge status={item.sentiment}>{item.sentiment}</Badge><span className="text-xs text-muted">{formatDate(item.loggedAt)}</span></div>
                <p className="text-sm leading-6 text-ink">{item.content}</p>
              </div>
            ))}
            {!interactions.length ? <p className="text-sm text-muted">No interactions yet.</p> : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
