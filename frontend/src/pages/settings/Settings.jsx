import PageHeader from '../../components/ui/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { API_URL } from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Settings() {
  const { user } = useAuth();
  return (
    <div>
      <PageHeader eyebrow="Workspace" title="Settings" description="Frontend configuration and account details." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h3 className="text-lg font-black text-ink">Account</h3>
          <div className="mt-4 space-y-3 text-sm"><p><span className="font-bold text-muted">Name:</span> {user?.name}</p><p><span className="font-bold text-muted">Email:</span> {user?.email}</p><Badge status="active">Authenticated</Badge></div>
        </Card>
        <Card>
          <h3 className="text-lg font-black text-ink">API connection</h3>
          <p className="mt-3 rounded-2xl bg-soft p-4 font-mono text-sm text-primary">{API_URL}</p>
          <p className="mt-3 text-sm leading-6 text-muted">Change this using <code>VITE_API_URL</code> in your .env file.</p>
        </Card>
      </div>
    </div>
  );
}
