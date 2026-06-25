import React from 'react';
import { Compass, FolderKanban, Sparkles, CheckCircle2, Clock3, BarChart3 } from 'lucide-react';

const ExplorerPanel = ({ stats, tasks, activePage, onNavigate }) => {
  const completionRate = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;
  const nextTask = [...tasks]
    .filter((task) => task.status !== 'Completed')
    .sort((a, b) => new Date(a.deadline || 0) - new Date(b.deadline || 0))[0];

  const sections = [
    { id: 'overview', title: 'Overview', description: 'Live project pulse and task momentum', icon: Compass },
    { id: 'tasks', title: 'Tasks', description: 'Search, sort, and manage every task', icon: FolderKanban },
    { id: 'milestones', title: 'Milestones', description: 'Track deadlines and progress', icon: Sparkles },
    { id: 'insights', title: 'Insights', description: 'See completion trends and focus areas', icon: BarChart3 }
  ];

  return (
    <aside className="glass-panel border rounded-3xl p-5 shadow-sm dark:shadow-black/10 h-fit xl:sticky xl:top-24">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded-xl bg-brand-600/10 text-brand-600 dark:text-brand-400">
          <Compass className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Page Explorer</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Jump to the page you need</p>
        </div>
      </div>

      <div className="space-y-2 mb-5">
        {sections.map((section) => {
          const Icon = section.icon;
          const isActive = activePage === section.id;

          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onNavigate(section.id)}
              className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition-all ${
                isActive
                  ? 'border-brand-500/40 bg-brand-50 text-brand-700 shadow-sm dark:border-brand-500/30 dark:bg-brand-950/30 dark:text-brand-300'
                  : 'border-slate-200/70 bg-white/50 text-slate-700 hover:border-brand-200 hover:bg-slate-50 dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-200 dark:hover:border-brand-800/60 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className={`p-2 rounded-xl ${isActive ? 'bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">{section.title}</p>
                <p className={`text-xs ${isActive ? 'text-brand-600/80 dark:text-brand-300/80' : 'text-slate-500 dark:text-slate-400'}`}>
                  {section.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/80 dark:border-emerald-900/40 dark:bg-emerald-950/30 p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-sm font-semibold">Project Momentum</span>
          </div>
          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{completionRate}%</span>
        </div>
        <div className="h-2 rounded-full bg-emerald-100 dark:bg-emerald-900/50 overflow-hidden">
          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${completionRate}%` }} />
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <Clock3 className="w-3.5 h-3.5" />
          <span>
            {nextTask ? `Next focus: ${nextTask.title}` : 'Create your first task to start exploring'}
          </span>
        </div>
      </div>
    </aside>
  );
};

export default ExplorerPanel;
