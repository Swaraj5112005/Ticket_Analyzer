import React, { useState, useEffect } from 'react';
import api from '../api';

const Analytics = () => {
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/tickets');
      setTickets(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const total = tickets.length;
  const angry = tickets.filter(t => t.sentiment === 'angry').length;
  const happy = tickets.filter(t => t.sentiment === 'happy').length;
  const highPriority = tickets.filter(t => t.priority === 'high').length;
  const categories = tickets.reduce((acc, ticket) => {
    const category = ticket.category || 'General';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});

  const categoryEntries = Object.entries(categories).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-slate-900 p-8 shadow-2xl border border-slate-800">
        <div className="flex flex-col gap-3 md:flex-row md:justify-between md:items-center">
          <div>
            <h2 className="text-3xl font-semibold">Analytics</h2>
            <p className="text-slate-400 mt-2">Understand ticket trends and customer emotion at a glance.</p>
          </div>
          <div className="rounded-3xl bg-slate-800 px-5 py-4 text-slate-100">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Live tickets</p>
            <p className="mt-2 text-3xl font-semibold">{total}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-3xl bg-slate-900 p-6 shadow-2xl border border-slate-800">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Angry sentiment</p>
          <p className="mt-4 text-4xl font-semibold text-cyan-400">{total ? ((angry / total) * 100).toFixed(1) : '0.0'}%</p>
          <p className="mt-2 text-slate-400">Customers needing urgent attention.</p>
        </div>
        <div className="rounded-3xl bg-slate-900 p-6 shadow-2xl border border-slate-800">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-400">High priority</p>
          <p className="mt-4 text-4xl font-semibold text-amber-300">{highPriority}</p>
          <p className="mt-2 text-slate-400">Tickets flagged as top priority.</p>
        </div>
        <div className="rounded-3xl bg-slate-900 p-6 shadow-2xl border border-slate-800">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Positive sentiment</p>
          <p className="mt-4 text-4xl font-semibold text-emerald-300">{total ? ((happy / total) * 100).toFixed(1) : '0.0'}%</p>
          <p className="mt-2 text-slate-400">Happy conversations in the system.</p>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900 p-6 shadow-2xl border border-slate-800">
        <h3 className="text-xl font-semibold mb-4">Category Breakdown</h3>
        <div className="space-y-4">
          {categoryEntries.length ? (
            categoryEntries.map(([category, count]) => {
              const width = total ? Math.min(100, (count / total) * 100) : 0;
              return (
                <div key={category} className="space-y-2">
                  <div className="flex items-center justify-between text-slate-200">
                    <span>{category}</span>
                    <span>{count}</span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-800">
                    <div className="h-3 rounded-full bg-cyan-500" style={{ width: `${width}%` }} />
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-slate-400">No ticket data available yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
