import { useEffect, useMemo, useState } from 'react';
import { Bot, BriefcaseBusiness, Receipt, ShieldAlert, Users } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import Loader from '../../components/ui/Loader.jsx';
import ErrorBanner from '../../components/ui/ErrorBanner.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import RevenueChart from '../../components/charts/RevenueChart.jsx';
import ClientStatusChart from '../../components/charts/ClientStatusChart.jsx';
import { clientApi } from '../../api/clientApi.js';
import { projectApi } from '../../api/projectApi.js';
import { invoiceApi } from '../../api/invoiceApi.js';
import { aiApi } from '../../api/aiApi.js';
import { toArray } from '../../utils/normalize.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { formatDate } from '../../utils/formatDate.js';

export default function Dashboard() {
  const [state, setState] = useState({ clients: [], projects: [], invoices: [], content: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const [clientsRes, projectsRes, invoicesRes, contentRes] = await Promise.all([
          clientApi.getClients({ limit: 100 }),
          projectApi.getProjects(),
          invoiceApi.getInvoices(),
          aiApi.getAIContent(),
        ]);
        if (!mounted) return;
        setState({
          clients: toArray(clientsRes),
          projects: toArray(projectsRes),
          invoices: toArray(invoicesRes),
          content: toArray(contentRes),
        });
      } catch (err) {
        setError(err?.response?.data?.message || err.message || 'Could not load dashboard');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, []);

  const stats = useMemo(() => {
    const paidRevenue = state.invoices.filter((i) => i.status === 'paid').reduce((sum, i) => sum + (Number(i.total) || 0), 0);
    return {
      clients: state.clients.length,
      activeProjects: state.projects.filter((p) => p.status === 'active').length,
      paidRevenue,
      overdueInvoices: state.invoices.filter((i) => i.status === 'overdue').length,
      atRisk: state.clients.filter((c) => c.status === 'at-risk').length,
      aiContent: state.content.length,
    };
  }, [state]);

  if (loading) return <Loader label="Loading dashboard" />;

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title="Business command center"
        description="Track clients, revenue, projects, AI content, overdue invoices, and risk signals from one Velora dashboard."
      />
      <ErrorBanner message={error} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard label="Total clients" value={stats.clients} icon={Users} tone="blue" />
        <StatCard label="Active projects" value={stats.activeProjects} icon={BriefcaseBusiness} tone="green" />
        <StatCard label="Paid revenue" value={formatCurrency(stats.paidRevenue)} icon={Receipt} tone="slate" />
        <StatCard label="Overdue invoices" value={stats.overdueInvoices} icon={Receipt} tone="amber" />
        <StatCard label="At-risk clients" value={stats.atRisk} icon={ShieldAlert} tone="pink" />
        <StatCard label="AI drafts" value={stats.aiContent} icon={Bot} tone="blue" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <RevenueChart invoices={state.invoices} />
        <ClientStatusChart clients={state.clients} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <h3 className="text-lg font-black text-ink">Recent at-risk clients</h3>
          <div className="mt-4 space-y-3">
            {state.clients.filter((c) => c.status === 'at-risk').slice(0, 5).map((client) => (
              <div key={client._id} className="flex items-center justify-between rounded-2xl bg-soft p-4">
                <div>
                  <p className="font-black text-ink">{client.name}</p>
                  <p className="text-sm text-muted">{client.company || client.email}</p>
                </div>
                <Badge status="at-risk">Risk {client.riskScore || 0}</Badge>
              </div>
            ))}
            {!state.clients.filter((c) => c.status === 'at-risk').length ? <p className="text-sm text-muted">No at-risk clients right now.</p> : null}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-black text-ink">Latest invoices</h3>
          <div className="mt-4 space-y-3">
            {state.invoices.slice(0, 5).map((invoice) => (
              <div key={invoice._id} className="flex items-center justify-between rounded-2xl bg-soft p-4">
                <div>
                  <p className="font-black text-ink">{invoice.invoiceNumber}</p>
                  <p className="text-sm text-muted">Due {formatDate(invoice.dueDate)}</p>
                </div>
                <div className="text-right">
                  <p className="font-black text-ink">{formatCurrency(invoice.total)}</p>
                  <Badge status={invoice.status}>{invoice.status}</Badge>
                </div>
              </div>
            ))}
            {!state.invoices.length ? <p className="text-sm text-muted">No invoices created yet.</p> : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
