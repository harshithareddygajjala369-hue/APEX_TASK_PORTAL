import React from 'react';
import { Layers, FolderOpen, Play, CheckCircle2 } from 'lucide-react';

const DashboardStats = ({ stats, isLoading }) => {
  const cards = [
    {
      title: 'Total Tasks',
      value: stats.total || 0,
      icon: <Layers className="w-5 h-5" />,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-950/30',
      border: 'border-indigo-100 dark:border-indigo-950/20'
    },
    {
      title: 'Pending',
      value: stats.pending || 0,
      icon: <FolderOpen className="w-5 h-5" />,
      color: 'text-sky-600 dark:text-sky-400',
      bg: 'bg-sky-50 dark:bg-sky-950/30',
      border: 'border-sky-100 dark:border-sky-950/20'
    },
    {
      title: 'In Progress',
      value: stats.inProgress || 0,
      icon: <Play className="w-5 h-5" />,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/30',
      border: 'border-amber-100 dark:border-amber-950/20'
    },
    {
      title: 'Completed',
      value: stats.completed || 0,
      icon: <CheckCircle2 className="w-5 h-5" />,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
      border: 'border-emerald-100 dark:border-emerald-950/20'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 w-full">
      {cards.map((card, idx) => (
        <div
          key={idx}
          className={`glass-panel border p-5 rounded-2xl flex items-center justify-between shadow-sm dark:shadow-black/5 ${card.border}`}
        >
          <div>
            <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 block mb-1">
              {card.title}
            </span>
            {isLoading ? (
              <div className="h-8 w-12 rounded skeleton mt-1" />
            ) : (
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white transition-all">
                {card.value}
              </span>
            )}
          </div>
          <div className={`p-3 rounded-xl ${card.bg} ${card.color} hidden sm:block`}>
            {card.icon}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;
