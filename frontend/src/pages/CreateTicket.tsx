import React, { ChangeEvent, useState } from 'react';
import api from '../api';

const CreateTicket: React.FC = () => {
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [messages, setMessages] = useState<string[]>(['']);
  const [status, setStatus] = useState<string>('Use the form below to add a new ticket.');
  const [loading, setLoading] = useState<boolean>(false);

  const addMessage = () => {
    setMessages(prevMessages => [...prevMessages, '']);
  };

  const updateMessage = (index: number, value: string) => {
    setMessages(prevMessages => prevMessages.map((message, idx) => (idx === index ? value : message)));
  };

  const handleCreateTicket = async () => {
    const trimmedMessages = messages.map(message => message.trim()).filter(Boolean);

    if (!name.trim() || !email.trim() || trimmedMessages.length === 0) {
      setStatus('Please enter your name, email, and at least one message.');
      return;
    }

    const ticket = {
      name: name.trim(),
      email: email.trim(),
      messages: trimmedMessages,
    };

    setLoading(true);
    setStatus('Submitting your ticket...');

    try {
      const response = await api.post('/create-ticket', ticket);
      if (response.data?.ticket_id) {
        setStatus(`Ticket created successfully! Ticket ID: ${response.data.ticket_id}`);
        setName('');
        setEmail('');
        setMessages(['']);
      } else {
        setStatus('Ticket created but the response was unexpected.');
      }
    } catch (error: any) {
      console.error('Create ticket failed', error);
      if (error.response) {
        setStatus(`Server error: ${error.response.status} - ${error.response.data?.detail || error.response.statusText}`);
      } else {
        setStatus('Unable to reach backend. Please ensure the backend is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-800 bg-[#0a0f1a] p-8 shadow-2xl text-slate-100">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-semibold tracking-tight text-white">Create Ticket</h1>
          <p className="mt-3 text-slate-400">
            Add customer details
          </p>
        </div>
        <div className="rounded-full border border-slate-700 bg-slate-900 px-5 py-3 text-sm text-slate-300">
          Use the form below to add a new ticket.
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Name</span>
          <input
            type="text"
            value={name}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setName(event.target.value)}
            placeholder="Customer name"
            className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value)}
            placeholder="customer@example.com"
            className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400"
          />
        </label>
      </div>

      <div className="mt-8 space-y-4">
        {messages.map((message, index) => (
          <div key={index} className="rounded-3xl border border-slate-700 bg-slate-950 p-5">
            <div className="mb-4 flex items-center justify-between gap-4">
              <span className="text-sm font-semibold text-white">Message {index + 1}</span>
              <span className="text-xs text-slate-500">Add customer details here.</span>
            </div>
            <textarea
              value={message}
              onChange={(event: ChangeEvent<HTMLTextAreaElement>) => updateMessage(index, event.target.value)}
              placeholder={`Enter the text for message ${index + 1}`}
              className="w-full min-h-[140px] rounded-3xl border border-slate-800 bg-[#101828] px-4 py-4 text-slate-100 outline-none transition focus:border-cyan-400"
            />
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={addMessage}
          className="inline-flex items-center justify-center rounded-full bg-slate-800 px-6 py-3 text-sm font-medium text-slate-100 transition hover:bg-slate-700"
        >
          Add Message
        </button>

        <button
          type="button"
          onClick={handleCreateTicket}
          className="inline-flex items-center justify-center rounded-full bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
        >
          Create Ticket
        </button>
      </div>

      <p className="mt-4 text-sm text-slate-500">{status}</p>
    </section>
  );
};

export default CreateTicket;
