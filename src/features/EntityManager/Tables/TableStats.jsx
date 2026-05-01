import React from 'react';

const StatCard = ({ icon, label, value, color = '#0d9488', bgColor = '#ccfbf1' }) => (
  <div className="bg-white/60 backdrop-blur-2xl border border-white/40 rounded-3xl p-5 shadow-lg shadow-slate-200/50 flex items-center gap-4 transition-all duration-300 hover:shadow-teal-900/10">
    <div
      className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
      style={{ backgroundColor: bgColor }}
    >
      {icon}
    </div>
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500/80">{label}</p>
      <p className="text-2xl font-extrabold text-slate-900 tracking-tight">{value}</p>
    </div>
  </div>
);

const TableStats = ({ tables = [] }) => {
  const total = tables.length;
  const available = tables.filter((t) => t.isAvailable !== false).length;
  const disabled = total - available;
  const totalCapacity = tables.reduce((sum, t) => sum + (parseInt(t.occupancy, 10) || 0), 0);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard
        icon={
          <svg className="w-6 h-6 text-[#0d9488]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
          </svg>
        }
        label="Total Tables"
        value={total}
      />
      <StatCard
        icon={
          <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        }
        label="Available"
        value={available}
        bgColor="#dcfce7"
        color="#22c55e"
      />
      <StatCard
        icon={
          <svg className="w-6 h-6 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.368zm1.414-1.414L6.524 5.11a6 6 0 018.367 8.367zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" />
          </svg>
        }
        label="Disabled"
        value={disabled}
        bgColor="#fef3c7"
        color="#f59e0b"
      />
      <StatCard
        icon={
          <svg className="w-6 h-6 text-[#0d9488]" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
          </svg>
        }
        label="Total Capacity"
        value={`${totalCapacity} seats`}
      />
    </div>
  );
};

export default TableStats;
