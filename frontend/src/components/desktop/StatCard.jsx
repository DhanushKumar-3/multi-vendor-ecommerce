import React from 'react';

const StatCard = ({ title, value, icon: Icon, color = 'blue', description }) => {
  const colorMap = {
    blue: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    indigo: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    amber: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    rose: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  };

  return (
    <div className="bg-[#1c1d26] border border-white/5 p-5 rounded-2xl flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${colorMap[color] || colorMap.blue}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{title}</p>
        <h3 className="text-xl font-extrabold text-white mt-0.5">{value}</h3>
        {description && (
          <p className="text-[10px] text-slate-400 mt-1">{description}</p>
        )}
      </div>
    </div>
  );
};

export default StatCard;
