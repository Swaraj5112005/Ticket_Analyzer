import React, { useState, useEffect } from 'react';
import api from '../api';
import ReplyBox from '../components/ReplyBox';

const TicketDetail = ({ ticketId, setActiveTab }) => {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (ticketId) {
      fetchTicket();
    } else {
      setTicket(null);
    }
  }, [ticketId]);

  const fetchTicket = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/ticket/${ticketId}`);
      setTicket(response.data);
    } catch (error) {
      console.error('Error fetching ticket:', error);
    } finally {
      setLoading(false);
    }
  };

  const onReplyUpdate = (newReply) => {
    setTicket({ ...ticket, reply: newReply });
  };

  const handleResolve = async () => {
    if (!ticketId || !ticket) return;
    
    setResolving(true);
    try {
      const response = await api.post(`/tickets/${ticketId}/resolve`);
      
      if (response.data) {
        // Update local ticket state
        setTicket({ ...ticket, status: 'Resolved' });
        
        // Show success message
        setMessage('Ticket marked as resolved successfully!');
        
        // Optional: Go back to dashboard after resolving
        setTimeout(() => {
          setActiveTab('Dashboard');
        }, 1500);
      }
    } catch (error) {
      console.error('Error resolving ticket:', error);
      setMessage('Failed to resolve ticket. Please try again.');
    } finally {
      setResolving(false);
    }
  };

  const handleDelete = async () => {
    if (!ticketId || !ticket) return;
    
    // Confirmation dialog
    if (!window.confirm(`Are you sure you want to delete this ticket? This action cannot be undone.`)) {
      return;
    }

    setDeleting(true);
    try {
      const response = await api.delete(`/tickets/${ticketId}`);
      
      if (response.data) {
        // Show success message
        setMessage('Ticket deleted successfully!');
        
        // Go back to dashboard after deletion
        setTimeout(() => {
          setActiveTab('Dashboard');
        }, 1500);
      }
    } catch (error) {
      console.error('Error deleting ticket:', error);
      setMessage('Failed to delete ticket. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  if (!ticketId) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900 p-10 text-center text-slate-400">
        Select a ticket from the dashboard or create a new one to view details.
      </div>
    );
  }

  if (loading || !ticket) {
    return <div className="text-slate-300">Loading ticket details...</div>;
  }

  return (
    <div className="space-y-6">
      {message && (
        <div className={`rounded-3xl p-4 text-center ${
          message.includes('successfully') 
            ? 'bg-green-100 text-green-800 border border-green-200' 
            : 'bg-red-100 text-red-800 border border-red-200'
        }`}>
          {message}
        </div>
      )}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-semibold">Ticket Detail</h2>
          <p className="text-slate-400 mt-2">Review the summary, sentiment, and reply options.</p>
        </div>
        <div className="flex gap-3">
          {ticket.status !== 'Resolved' && (
            <button
              onClick={handleResolve}
              disabled={resolving || deleting}
              className="rounded-3xl bg-green-600 px-6 py-3 text-white hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {resolving ? 'Resolving...' : 'Mark as Resolved'}
            </button>
          )}
          <button
            onClick={handleDelete}
            disabled={deleting || resolving}
            className="rounded-3xl bg-red-600 px-6 py-3 text-white hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {deleting ? 'Deleting...' : 'Delete Ticket'}
          </button>
          <button
            onClick={() => setActiveTab('Dashboard')}
            className="rounded-3xl bg-slate-800 px-6 py-3 text-slate-100 hover:bg-slate-700 transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 p-6 shadow-2xl border border-slate-800">
        <div className="mb-5">
          <h3 className="text-xl font-semibold">Summary</h3>
          <p className="mt-3 text-slate-300">{ticket.summary}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-4 mb-6">
          <div className="rounded-3xl bg-slate-800 p-4 text-slate-100">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Status</p>
            <p className={`mt-3 text-lg font-semibold ${
              ticket.status === 'Resolved' ? 'text-green-400' : 
              ticket.status === 'Replied' ? 'text-blue-400' : 
              'text-yellow-400'
            }`}>
              {ticket.status || 'Open'}
            </p>
          </div>
          <div className="rounded-3xl bg-slate-800 p-4 text-slate-100">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Sentiment</p>
            <p className="mt-3 text-lg font-semibold">{ticket.sentiment}</p>
          </div>
          <div className="rounded-3xl bg-slate-800 p-4 text-slate-100">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Priority</p>
            <p className="mt-3 text-lg font-semibold">{ticket.priority}</p>
          </div>
          <div className="rounded-3xl bg-slate-800 p-4 text-slate-100">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Category</p>
            <p className="mt-3 text-lg font-semibold">{ticket.category}</p>
          </div>
        </div>

        <div>
          <h3 className="text-xl font-semibold mb-4">Conversation</h3>
          <div className="space-y-3">
            {ticket.messages.map((msg, index) => (
              <div key={index} className="rounded-3xl bg-slate-800 p-4 text-slate-200 border border-slate-700">
                <span className="block text-xs uppercase tracking-[0.2em] text-slate-500 mb-2">Message {index + 1}</span>
                <p>{msg}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ReplyBox
        ticketId={ticketId}
        initialReply={ticket.reply}
        customerEmail={ticket.email}
        onReplyUpdate={onReplyUpdate}
      />
    </div>
  );
};

export default TicketDetail;
