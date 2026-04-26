import React, { useState, useEffect, ChangeEvent } from 'react';
import api from '../api';
import TicketCard from '../components/TicketCard';

interface Ticket {
  ticket_id?: string;
  id?: string;
  name?: string;
  email?: string;
  messages: string[];
  category: string;
  priority: string;
  sentiment: string;
  summary: string;
  reply: string;
  created_at: string;
  status: string;
}

interface DashboardProps {
  setActiveTab: (tab: string) => void;
  setSelectedTicketId: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setActiveTab, setSelectedTicketId }) => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [ticketIdSearch, setTicketIdSearch] = useState<string>('');
  const [replyTexts, setReplyTexts] = useState<{ [key: string]: string }>({});
  const [replyEmails, setReplyEmails] = useState<{ [key: string]: string }>({});
  const [sending, setSending] = useState<{ [key: string]: boolean }>({});
  const [deleting, setDeleting] = useState<{ [key: string]: boolean }>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [message, setMessage] = useState<string>('');

  // Helper function to get ticket ID (handles both id and ticket_id fields)
  const getTicketId = (ticket: Ticket): string => {
    return ticket.ticket_id || ticket.id || '';
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/tickets');
      const ticketsData = Array.isArray(response.data) ? response.data : [];
      setTickets(ticketsData);
      // Initialize reply texts and fallback emails for tickets
      const initialReplies: { [key: string]: string } = {};
      const initialEmails: { [key: string]: string } = {};
      ticketsData.forEach((ticket: Ticket) => {
        const ticketId = getTicketId(ticket);
        if (ticketId) {
          initialReplies[ticketId] = ticket.reply || '';
          if (ticket.email) {
            initialEmails[ticketId] = ticket.email;
          }
        }
      });
      setReplyTexts(initialReplies);
      setReplyEmails(initialEmails);
    } catch (error) {
      console.error('Error fetching tickets:', error);
      setError('Failed to load tickets');
      setTickets([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const searchByTicketId = () => {
    if (!ticketIdSearch.trim()) return tickets;
    
    const searchTerm = ticketIdSearch.toLowerCase().trim();
    return tickets.filter(ticket => {
      const ticketId = getTicketId(ticket);
      return ticketId && ticketId.toLowerCase().includes(searchTerm);
    });
  };

  const filteredTickets = (tickets || []).filter(ticket => {
    if (!ticket) return false;
    
    // If ticket ID search is active, only use that filter
    if (ticketIdSearch.trim()) {
      const ticketId = getTicketId(ticket);
      return ticketId && ticketId.toLowerCase().includes(ticketIdSearch.toLowerCase().trim());
    }
    
    // Otherwise use the general search and filters
    const text = `${ticket.category || ''} ${ticket.summary || ''} ${ticket.sentiment || ''}`.toLowerCase();
    const matchesSearch = text.includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (filter === 'angry') return ticket.sentiment === 'angry';
    if (filter === 'urgent') return ticket.priority === 'high';
    if (filter === 'resolved') return ticket.status === 'Resolved';
    return true;
  });

  const angryCount = tickets.filter(t => t.sentiment === 'angry').length;
  const highCount = tickets.filter(t => t.priority === 'high').length;

  const onViewDetail = (ticket: Ticket) => {
    const ticketId = getTicketId(ticket);
    setSelectedTicketId(ticketId);
    setActiveTab('Ticket Detail');
  };

  const handleReplyChange = (ticket: Ticket, value: string) => {
    const ticketId = getTicketId(ticket);
    setReplyTexts(prev => ({ ...prev, [ticketId]: value }));
  };

  const handleTicketIdSearch = () => {
    if (!ticketIdSearch.trim()) {
      // Clear ticket ID search and show all tickets
      setTicketIdSearch('');
      return;
    }
    
    const foundTickets = searchByTicketId();
    if (foundTickets.length === 1) {
      // If exactly one ticket found, auto-navigate to it
      const ticketId = getTicketId(foundTickets[0]);
      setSelectedTicketId(ticketId);
      setActiveTab('Ticket Detail');
    }
  };

  const handleSendEmail = async (ticket: Ticket) => {
    const ticketId = getTicketId(ticket);
    const replyBody = replyTexts[ticketId];
    if (!replyBody.trim()) {
      setMessage('Please enter a reply message.');
      return;
    }

    const customerEmail = ticket.email?.trim() || replyEmails[ticketId]?.trim();
    if (!customerEmail) {
      setMessage('Please enter a customer email before sending.');
      return;
    }

    setSending(prev => ({ ...prev, [ticketId]: true }));
    try {
      const response = await api.post(`/tickets/${ticketId}/send-email`, {
        reply_body: replyBody,
        customer_email: customerEmail,
      });
      setMessage('Reply sent successfully!');
      // Refresh tickets to update status
      fetchTickets();
      // Clear message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      console.error('Error sending email:', error);
      const backendMessage = error.response?.data?.detail || error.message || 'Failed to send reply.';
      setMessage(`Failed to send reply: ${backendMessage}`);
    } finally {
      setSending(prev => ({ ...prev, [ticketId]: false }));
    }
  };

  const handleDelete = async (ticket: Ticket) => {
    const ticketId = getTicketId(ticket);
    
    // Confirmation dialog
    if (!window.confirm(`Are you sure you want to delete this ticket? This action cannot be undone.`)) {
      return;
    }

    setDeleting(prev => ({ ...prev, [ticketId]: true }));
    try {
      const response = await api.delete(`/tickets/${ticketId}`);
      setMessage('Ticket deleted successfully!');
      // Refresh tickets to remove the deleted one
      fetchTickets();
      // Clear message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      console.error('Error deleting ticket:', error);
      const backendMessage = error.response?.data?.detail || error.message || 'Failed to delete ticket.';
      setMessage(`Failed to delete ticket: ${backendMessage}`);
    } finally {
      setDeleting(prev => ({ ...prev, [ticketId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-2xl text-slate-400">Loading tickets...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-2xl text-red-400">Error: {error}</div>
        <button 
          onClick={fetchTickets} 
          className="mt-4 px-4 py-2 bg-cyan-500 text-white rounded-2xl hover:bg-cyan-600"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      {message && (
        <div className={`rounded-3xl p-4 text-center mb-6 ${
          message.includes('successfully') 
            ? 'bg-green-100 text-green-800 border border-green-200' 
            : 'bg-red-100 text-red-800 border border-red-200'
        }`}>
          {message}
        </div>
      )}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-slate-900 p-6 shadow-2xl border border-slate-800">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Total tickets</p>
          <p className="mt-3 text-4xl font-semibold text-white">{tickets.length}</p>
        </div>
        <div className="rounded-3xl bg-gradient-to-r from-cyan-600 to-sky-500 p-6 shadow-2xl text-slate-950">
          <p className="text-sm uppercase tracking-[0.2em]">Angry customers</p>
          <p className="mt-3 text-4xl font-semibold">{angryCount}</p>
        </div>
        <div className="rounded-3xl bg-gradient-to-r from-amber-500 to-orange-500 p-6 shadow-2xl text-slate-950">
          <p className="text-sm uppercase tracking-[0.2em]">High priority</p>
          <p className="mt-3 text-4xl font-semibold">{highCount}</p>
        </div>
      </div>

      <div className="mb-4 grid gap-3 md:grid-cols-[1fr_auto_auto]">
        <input
          type="text"
          value={ticketIdSearch}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setTicketIdSearch(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleTicketIdSearch()}
          placeholder="Search by Ticket ID (e.g., 12345678-abcd-1234-efgh-1234567890ab)"
          className="px-5 py-3 rounded-3xl border border-slate-700 bg-slate-900 text-slate-100 outline-none focus:border-cyan-400 placeholder-slate-500"
        />
        <button
          onClick={handleTicketIdSearch}
          className="px-6 py-3 rounded-3xl bg-cyan-500 text-slate-950 font-medium hover:bg-cyan-400 transition whitespace-nowrap"
        >
          {ticketIdSearch.trim() ? 'Clear' : 'Search'}
        </button>
        {ticketIdSearch.trim() && (
          <div className="px-4 py-3 rounded-3xl bg-slate-800 text-slate-300 text-sm flex items-center">
            Found: {filteredTickets.length} ticket{filteredTickets.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      <div className="mb-6 grid gap-3 md:grid-cols-[1fr_220px]">
        <input
          value={search}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
          placeholder={ticketIdSearch.trim() ? "General search disabled (Ticket ID search active)" : "Search by category, sentiment, or ticket summary"}
          className={`w-full px-5 py-4 rounded-3xl border border-slate-700 bg-slate-900 text-slate-100 outline-none focus:border-cyan-400 ${ticketIdSearch.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}
          disabled={ticketIdSearch.trim() !== ''}
        />
        <div className="flex gap-2 flex-wrap justify-end">
          {['all', 'angry', 'urgent', 'resolved'].map(option => (
            <button
              key={option}
              onClick={() => setFilter(option)}
              className={`px-4 py-3 rounded-3xl font-medium transition ${
                filter === option ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {option === 'all' ? 'All' : option === 'urgent' ? 'Urgent' : option === 'resolved' ? 'Resolved' : 'Angry'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {filteredTickets.length > 0 ? (
          filteredTickets.map(ticket => (
            <div key={getTicketId(ticket)} className="rounded-3xl bg-slate-900 p-6 shadow-2xl border border-slate-800">
              <TicketCard ticket={ticket} onViewDetail={onViewDetail} />
              <div className="mt-4 space-y-4">
                {!ticket.email && (
                  <label className="block text-sm font-medium text-slate-300">
                    Customer Email
                    <input
                      type="email"
                      value={replyEmails[getTicketId(ticket)] || ''}
                      onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        setReplyEmails(prev => ({ ...prev, [getTicketId(ticket)]: e.target.value }))
                      }
                      placeholder="customer@example.com"
                      className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-400"
                    />
                  </label>
                )}

                <label className="block text-sm font-medium text-slate-300">Suggested Reply</label>
                <textarea
                  value={replyTexts[getTicketId(ticket)] || ''}
                  onChange={(e: ChangeEvent<HTMLTextAreaElement>) => handleReplyChange(ticket, e.target.value)}
                  className="w-full min-h-[100px] rounded-3xl border border-slate-700 bg-slate-950 p-4 text-slate-100 outline-none focus:border-cyan-400"
                  placeholder="Edit the suggested reply..."
                />
                <button
                  onClick={() => handleSendEmail(ticket)}
                  disabled={sending[getTicketId(ticket)] || deleting[getTicketId(ticket)]}
                  className="mt-3 w-full rounded-3xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {sending[getTicketId(ticket)] ? 'Sending...' : 'Send Reply'}
                </button>
                <button
                  onClick={() => handleDelete(ticket)}
                  disabled={deleting[getTicketId(ticket)] || sending[getTicketId(ticket)]}
                  className="mt-2 w-full rounded-3xl bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {deleting[getTicketId(ticket)] ? 'Deleting...' : 'Delete Ticket'}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="lg:col-span-3 rounded-3xl border border-dashed border-slate-700 bg-slate-900 p-10 text-center text-slate-400">
            No tickets match this view yet. Create a new ticket or adjust your filters.
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
