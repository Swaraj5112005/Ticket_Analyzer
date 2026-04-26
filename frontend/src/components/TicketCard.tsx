import React from 'react';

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

interface TicketCardProps {
  ticket: Ticket;
  onViewDetail: (ticket: Ticket) => void;
}

const TicketCard: React.FC<TicketCardProps> = ({ ticket, onViewDetail }) => {
  const getTicketId = (ticket: Ticket): string => {
    return ticket.ticket_id || ticket.id || '';
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment?.toLowerCase()) {
      case 'angry': return 'bg-red-100 text-red-800';
      case 'happy': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high': return 'bg-amber-100 text-amber-800';
      case 'medium': return 'bg-sky-100 text-sky-800';
      default: return 'bg-emerald-100 text-emerald-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'replied': return 'bg-blue-100 text-blue-800';
      case 'open': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  // Safety check
  if (!ticket) {
    return (
      <div className="bg-slate-900 text-slate-100 p-5 rounded-3xl shadow-2xl border border-slate-700">
        <p className="text-slate-400">Invalid ticket data</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 text-slate-100 p-5 rounded-3xl shadow-2xl border border-slate-700 hover:-translate-y-1 transform transition">
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-xl">
            {ticket.summary && typeof ticket.summary === 'string' ? ticket.summary : 'Support ticket'}
          </h3>
          <div className="text-xs bg-slate-800 px-2 py-1 rounded-lg font-mono text-cyan-400">
            ID: {getTicketId(ticket).substring(0, 8)}...
          </div>
        </div>
        <p className="text-sm text-slate-400 mb-3">
          Category: {ticket.category && typeof ticket.category === 'string' ? ticket.category : 'General'}
        </p>
        <p className="text-sm text-slate-300 overflow-hidden">
          {ticket.messages && Array.isArray(ticket.messages) && ticket.messages.length > 0 && typeof ticket.messages[0] === 'string' 
            ? ticket.messages[0] 
            : 'No conversation details available yet.'}
        </p>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(ticket.status || 'open')}`}>
          {ticket.status || 'open'}
        </span>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getSentimentColor(ticket.sentiment || 'neutral')}`}>
          {ticket.sentiment || 'neutral'}
        </span>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getPriorityColor(ticket.priority || 'low')}`}>
          {ticket.priority || 'low'}
        </span>
      </div>
      <button
        onClick={() => onViewDetail(ticket)}
        className="w-full bg-cyan-500 text-slate-950 py-3 rounded-2xl font-medium hover:bg-cyan-400 transition"
      >
        View Details
      </button>
    </div>
  );
};

export default TicketCard;
