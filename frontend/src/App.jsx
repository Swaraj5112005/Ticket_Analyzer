import { useState } from 'react';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';
import Dashboard from './pages/Dashboard';
import CreateTicket from './pages/CreateTicket';
import TicketDetail from './pages/TicketDetail';
import Analytics from './pages/Analytics';

function App() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  const renderTab = () => {
    switch (activeTab) {
      case 'Dashboard':
        return (
          <ErrorBoundary>
            <Dashboard setActiveTab={setActiveTab} setSelectedTicketId={setSelectedTicketId} />
          </ErrorBoundary>
        );
      case 'Create Ticket':
        return (
          <ErrorBoundary>
            <CreateTicket setActiveTab={setActiveTab} setSelectedTicketId={setSelectedTicketId} />
          </ErrorBoundary>
        );
      case 'Ticket Detail':
        return (
          <ErrorBoundary>
            <TicketDetail ticketId={selectedTicketId} setActiveTab={setActiveTab} />
          </ErrorBoundary>
        );
      case 'Analytics':
        return (
          <ErrorBoundary>
            <Analytics />
          </ErrorBoundary>
        );
      default:
        return (
          <ErrorBoundary>
            <Dashboard setActiveTab={setActiveTab} setSelectedTicketId={setSelectedTicketId} />
          </ErrorBoundary>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="container mx-auto p-4">
        <section className="rounded-3xl bg-gradient-to-r from-slate-800 via-indigo-700 to-cyan-600 p-8 shadow-2xl mb-6">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold tracking-tight">Support Workspace</h1>
            <p className="mt-4 text-slate-200 leading-relaxed">
              Monitor tickets, generate replies, and review customer sentiment in one polished dashboard.
            </p>
          </div>
        </section>
        {renderTab()}
      </div>
    </div>
  );
}

export default App;
