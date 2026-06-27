import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import DashboardLayout from '../components/layout/DashboardLayout.jsx';
import Login from '../pages/auth/Login.jsx';
import Register from '../pages/auth/Register.jsx';
import Dashboard from '../pages/dashboard/Dashboard.jsx';
import Clients from '../pages/clients/Clients.jsx';
import ClientDetails from '../pages/clients/ClientDetails.jsx';
import Projects from '../pages/projects/Projects.jsx';
import ProjectDetails from '../pages/projects/ProjectDetails.jsx';
import Invoices from '../pages/invoices/Invoices.jsx';
import CreateInvoice from '../pages/invoices/CreateInvoice.jsx';
import InvoiceDetails from '../pages/invoices/InvoiceDetails.jsx';
import Interactions from '../pages/interactions/Interactions.jsx';
import ProposalGenerator from '../pages/ai/ProposalGenerator.jsx';
import FollowUpGenerator from '../pages/ai/FollowUpGenerator.jsx';
import Insights from '../pages/ai/Insights.jsx';
import AIContent from '../pages/ai/AIContent.jsx';
import RiskCenter from '../pages/risk/RiskCenter.jsx';
import Settings from '../pages/settings/Settings.jsx';
import NotFound from '../pages/NotFound.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/clients/:id" element={<ClientDetails />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetails />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/invoices/create" element={<CreateInvoice />} />
          <Route path="/invoices/:id" element={<InvoiceDetails />} />
          <Route path="/interactions" element={<Interactions />} />
          <Route path="/ai/proposal" element={<ProposalGenerator />} />
          <Route path="/ai/follow-up" element={<FollowUpGenerator />} />
          <Route path="/ai/insights" element={<Insights />} />
          <Route path="/ai/content" element={<AIContent />} />
          <Route path="/risk" element={<RiskCenter />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
