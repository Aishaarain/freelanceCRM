import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Loader from '../../components/ui/Loader.jsx';
import ErrorBanner from '../../components/ui/ErrorBanner.jsx';
import { projectApi } from '../../api/projectApi.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { formatDate } from '../../utils/formatDate.js';

export default function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => { projectApi.getProject(id).then(setProject).catch((err) => setError(err?.response?.data?.message || err.message)).finally(() => setLoading(false)); }, [id]);
  if (loading) return <Loader label="Loading project" />;
  if (!project) return <ErrorBanner message={error || 'Project not found'} />;

  return (
    <div>
      <PageHeader eyebrow="Project" title={project.title} description={project.clientId?.name ? `Client: ${project.clientId.name}` : 'Project details'} actions={<Link to="/projects"><Button variant="secondary">Back</Button></Link>} />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <Badge status={project.status}>{project.status}</Badge>
          <h2 className="mt-4 text-xl font-black text-ink">Description</h2>
          <p className="mt-3 text-sm leading-7 text-muted">{project.description || 'No description added.'}</p>
          <h3 className="mt-6 text-lg font-black text-ink">Deliverables</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {project.deliverables?.length ? project.deliverables.map((d) => <span key={d} className="rounded-full bg-soft px-3 py-1 text-xs font-bold text-primary">{d}</span>) : <p className="text-sm text-muted">No deliverables added.</p>}
          </div>
        </Card>
        <Card>
          <p className="text-sm font-bold text-muted">Budget</p>
          <p className="mt-2 text-4xl font-black text-ink">{formatCurrency(project.budget, project.currency)}</p>
          <div className="mt-6 grid gap-4">
            <div className="rounded-2xl bg-soft p-4"><p className="text-xs font-bold text-muted">Start</p><p className="font-black text-ink">{formatDate(project.startDate)}</p></div>
            <div className="rounded-2xl bg-soft p-4"><p className="text-xs font-bold text-muted">End</p><p className="font-black text-ink">{formatDate(project.endDate)}</p></div>
          </div>
        </Card>
      </div>
    </div>
  );
}
