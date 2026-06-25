import React, { useState, useEffect } from 'react';
import { X, Save, CalendarRange } from 'lucide-react';

const TaskModal = ({ isOpen, onClose, onSave, task, isLoading }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Pending');
  const [deadline, setDeadline] = useState('');
  const [errors, setErrors] = useState({});

  // Helper to format ISO string to local YYYY-MM-DDTHH:MM for datetime-local input
  const formatISOToDatetimeLocal = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return '';
      
      const tzoffset = date.getTimezoneOffset() * 60000;
      const localISOTime = new Date(date.getTime() - tzoffset).toISOString().slice(0, 16);
      return localISOTime;
    } catch (e) {
      return '';
    }
  };

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setStatus(task.status || 'Pending');
      setDeadline(formatISOToDatetimeLocal(task.deadline));
    } else {
      setTitle('');
      setDescription('');
      setStatus('Pending');
      setDeadline('');
    }
    setErrors({});
  }, [task, isOpen]);

  if (!isOpen) return null;

  // Client-side Validation
  const validateForm = () => {
    const tempErrors = {};
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      tempErrors.title = 'Task Title is required.';
    } else if (trimmedTitle.length < 3) {
      tempErrors.title = 'Title must be at least 3 characters long.';
    } else if (trimmedTitle.length > 100) {
      tempErrors.title = 'Title must not exceed 100 characters.';
    }

    if (description.length > 1000) {
      tempErrors.description = 'Description must not exceed 1000 characters.';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    // Format local datetime-local picker value back to standard ISO string
    let formattedDeadline = null;
    if (deadline) {
      formattedDeadline = new Date(deadline).toISOString();
    }

    onSave({
      title: title.trim(),
      description: description.trim(),
      status,
      deadline: formattedDeadline
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs animate-fade-in"
        onClick={isLoading ? undefined : onClose}
      />
      
      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg overflow-hidden text-left align-middle transition-all transform bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-10 animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            {task ? 'Edit Mini-Project Task' : 'Create New Project Task'}
          </h3>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-500 dark:hover:text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-5">
            {/* Title */}
            <div>
              <label htmlFor="task-title" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Task Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="task-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Set up MySQL database connection"
                disabled={isLoading}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none dark:text-white glass-input ${
                  errors.title 
                    ? 'border-rose-500/50 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20' 
                    : ''
                }`}
              />
              {errors.title && (
                <p className="mt-1.5 text-xs font-medium text-rose-500 flex items-center gap-1 animate-fadeIn">
                  {errors.title}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Status */}
              <div>
                <label htmlFor="task-status" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Status
                </label>
                <select
                  id="task-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  disabled={isLoading}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none dark:text-white glass-input"
                >
                  <option value="Pending" className="dark:bg-slate-900">Pending</option>
                  <option value="In Progress" className="dark:bg-slate-900">In Progress</option>
                  <option value="Completed" className="dark:bg-slate-900">Completed</option>
                </select>
              </div>

              {/* Deadline */}
              <div>
                <label htmlFor="task-deadline" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                  <CalendarRange className="w-4 h-4 text-slate-400" />
                  Target Deadline
                </label>
                <input
                  id="task-deadline"
                  type="datetime-local"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  disabled={isLoading}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none dark:text-white glass-input"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="task-desc" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Description
              </label>
              <textarea
                id="task-desc"
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detail the mini-project specifications, tech stacks used, or milestones..."
                disabled={isLoading}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none dark:text-white glass-input resize-none ${
                  errors.description 
                    ? 'border-rose-500/50 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20' 
                    : ''
                }`}
              />
              <div className="flex justify-between items-center mt-1.5">
                {errors.description ? (
                  <p className="text-xs font-medium text-rose-500 animate-fadeIn">{errors.description}</p>
                ) : (
                  <span />
                )}
                <span className={`text-[10px] font-medium ${description.length > 1000 ? 'text-rose-500' : 'text-slate-400 dark:text-slate-500'}`}>
                  {description.length}/1000 characters
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 text-sm font-medium rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-sm hover:shadow-brand-500/20 hover:shadow-lg disabled:opacity-50 transition-all flex items-center gap-2"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {task ? 'Save Changes' : 'Create Task'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
