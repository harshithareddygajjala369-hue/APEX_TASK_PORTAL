import React from 'react';
import { Calendar, Edit3, Trash2, CheckCircle2, Clock, PlayCircle, AlertCircle } from 'lucide-react';

const TaskCard = ({ task, onEdit, onDelete }) => {
  const { title, description, status, created_at, deadline } = task;

  // Check if task is overdue (past deadline and not Completed)
  const isOverdue = () => {
    if (!deadline || status === 'Completed') return false;
    return new Date(deadline) < new Date();
  };

  // Status badge styling helper
  const getStatusBadge = () => {
    if (isOverdue()) {
      return {
        bg: 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border-rose-200/50 dark:border-rose-900/30',
        icon: <AlertCircle className="w-3.5 h-3.5 text-rose-500 animate-pulse-subtle" />,
        label: 'Overdue'
      };
    }

    switch (status) {
      case 'Completed':
        return {
          bg: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200/50 dark:border-emerald-900/30',
          icon: <CheckCircle2 className="w-3.5 h-3.5" />,
          label: 'Completed'
        };
      case 'In Progress':
        return {
          bg: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200/50 dark:border-amber-900/30',
          icon: <Clock className="w-3.5 h-3.5 animate-pulse-subtle" />,
          label: 'In Progress'
        };
      default:
        return {
          bg: 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 border-indigo-200/50 dark:border-indigo-900/30',
          icon: <PlayCircle className="w-3.5 h-3.5" />,
          label: 'Pending'
        };
    }
  };

  const badge = getStatusBadge();

  // Date/Time formatter
  const formatDateTime = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return '';
      
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoString;
    }
  };

  return (
    <div className="glass-card flex flex-col justify-between p-5 rounded-2xl border shadow-sm dark:shadow-black/10 overflow-hidden relative group">
      {/* Top Banner Accent depending on status/overdue */}
      <div className={`absolute top-0 left-0 w-full h-[3px] transition-all ${
        isOverdue() ? 'bg-rose-500' : status === 'Completed' ? 'bg-emerald-500' : status === 'In Progress' ? 'bg-amber-500' : 'bg-indigo-500'
      }`} />
      
      <div>
        {/* Card Header: Title & Badge */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <h4 className="font-bold text-slate-900 dark:text-slate-100 text-[15px] sm:text-base leading-snug line-clamp-2">
            {title}
          </h4>
          <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border flex-shrink-0 ${badge.bg}`}>
            {badge.icon}
            {badge.label}
          </span>
        </div>

        {/* Card Body: Description */}
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-5 leading-relaxed line-clamp-4 break-words">
          {description || <span className="italic text-slate-400/80 dark:text-slate-500/85">No description provided.</span>}
        </p>
      </div>

      {/* Card Footer: Metadata and Actions */}
      <div className="flex flex-col gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800/80">
        
        {/* Created Date & Target Deadline */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 font-medium">
            <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Created: {formatDateTime(created_at)}</span>
          </div>
          {deadline && (
            <div className={`flex items-center gap-1.5 text-xs font-semibold ${
              isOverdue() ? 'text-rose-500 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
            }`}>
              <Clock className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Deadline: {formatDateTime(deadline)}</span>
            </div>
          )}
        </div>

        {/* Actions Button Row */}
        <div className="flex items-center justify-end w-full">
          <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={onEdit}
              className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-all active:scale-95"
              title="Edit Task"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={onDelete}
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-all active:scale-95"
              title="Delete Task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TaskCard;
