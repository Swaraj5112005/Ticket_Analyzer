import React from 'react';

const Navbar = ({ activeTab, setActiveTab }) => {
  const tabs = ['Dashboard', 'Create Ticket', 'Ticket Detail', 'Analytics'];

  return (
    <nav className="bg-slate-900 text-slate-100 shadow-2xl">
      <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 flex items-center justify-center text-slate-950 font-bold">HD</div>
            <div>
              <h1 className="text-2xl font-semibold">HelpDesk</h1>
              <p className="text-sm text-slate-400">Fast ticket Analytics and quick replies</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                activeTab === tab
                  ? 'bg-cyan-400 text-slate-950 shadow-lg'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
