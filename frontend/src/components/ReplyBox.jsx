import React, { useState, useEffect } from 'react';
import api from '../api';

const ReplyBox = ({ ticketId, initialReply, customerEmail: initialCustomerEmail, onReplyUpdate }) => {
  const [reply, setReply] = useState(initialReply || '');
  const [customerEmail, setCustomerEmail] = useState(initialCustomerEmail || '');
  const [tone, setTone] = useState('friendly');
  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState('Ready to generate a response');
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setReply(initialReply || '');
  }, [initialReply]);

  useEffect(() => {
    setCustomerEmail(initialCustomerEmail || '');
  }, [initialCustomerEmail]);

  const generateReply = async () => {
    if (!ticketId) return;
    setStatus('Generating reply...');
    try {
      const response = await api.post('/generate-reply', {
        ticket_id: ticketId,
        tone,
      });
      setReply(response.data.reply);
      onReplyUpdate(response.data.reply);
      setStatus('Reply generated successfully');
      setIsEditing(false);
      setSent(false);
    } catch (error) {
      console.error('Error generating reply:', error);
      setStatus('Unable to generate reply. Check connection.');
    }
  };

  const sendReply = async () => {
    if (!reply.trim()) {
      setMessage('Please generate or enter a reply first.');
      return;
    }

    if (!customerEmail.trim()) {
      setMessage('Please provide a customer email before sending.');
      return;
    }

    if (!ticketId) return;

    setIsSending(true);
    setStatus('Sending reply...');

    try {
      const response = await api.post(`/tickets/${ticketId}/send-email`, {
        reply_body: reply,
        customer_email: customerEmail.trim(),
      });

      const message = response.data?.message || 'Reply sent to the customer successfully!';
      setStatus(message);
      setSent(true);
      setIsEditing(false);
      onReplyUpdate(reply);
    } catch (error) {
      console.error('Error sending reply:', error);
      const backendMessage = error?.response?.data?.detail || error?.message || 'Failed to send reply.';
      setStatus(`Failed to send reply: ${backendMessage}`);
      setMessage(`Failed to send reply: ${backendMessage}`);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-3xl shadow-2xl border border-slate-200">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-3">
        <div>
          <h3 className="text-xl font-semibold text-slate-900">Reply Builder</h3>
          <p className="text-sm text-slate-500">Generate polished replies and customize the tone instantly.</p>
        </div>
        <div className="text-right text-sm text-slate-400">{status}</div>
      </div>

      {isEditing ? (
        <textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          className="w-full p-4 border border-slate-300 rounded-2xl mb-4 text-slate-900"
          rows={5}
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 min-h-[160px] mb-4 text-slate-700">
          {reply ? reply : <span className="text-slate-400">Generated reply will appear here.</span>}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {!customerEmail.trim() && (
          <label className="block text-sm font-medium text-slate-500">
            Customer Email
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="customer@example.com"
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none"
            />
          </label>
        )}

        <div className="grid grid-cols-1 md:grid-cols-[180px_minmax(0,1fr)] gap-3 items-center">
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="px-4 py-3 rounded-2xl border border-slate-300 bg-white text-slate-900"
          >
            <option value="friendly">Friendly</option>
            <option value="formal">Formal</option>
            <option value="apologetic">Apologetic</option>
            <option value="supportive">Supportive</option>
          </select>

          <div className="flex flex-wrap gap-3 justify-end">
            <button
              onClick={generateReply}
              className="bg-cyan-600 text-white px-5 py-3 rounded-2xl hover:bg-cyan-700 transition"
              type="button"
            >
              Generate Reply
            </button>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="bg-amber-500 text-slate-950 px-5 py-3 rounded-2xl hover:bg-amber-600 transition"
              type="button"
            >
              {isEditing ? 'Preview' : 'Edit'}
            </button>
            <button
              onClick={sendReply}
              disabled={isSending || sent}
              className="bg-slate-900 text-white px-5 py-3 rounded-2xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
              type="button"
            >
              {isSending ? 'Sending...' : sent ? 'Sent' : 'Send Reply'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReplyBox;
