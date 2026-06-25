import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle2, AlertTriangle, AlertCircle, Info } from 'lucide-react';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success', duration = 4000) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      removeToast(id);
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const ToastItem = ({ toast, onClose }) => {
  const { message, type } = toast;
  
  // Custom design configurations based on status types
  const styles = {
    success: {
      bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/20 dark:border-emerald-500/30',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
      text: 'text-emerald-800 dark:text-emerald-300'
    },
    error: {
      bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-500/20 dark:border-rose-500/30',
      icon: <AlertCircle className="w-5 h-5 text-rose-500" />,
      text: 'text-rose-800 dark:text-rose-300'
    },
    warning: {
      bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-500/20 dark:border-amber-500/30',
      icon: <AlertTriangle className="w-5 h-5 text-amber-500" />,
      text: 'text-amber-800 dark:text-amber-300'
    },
    info: {
      bg: 'bg-sky-50 dark:bg-sky-950/40 border-sky-500/20 dark:border-sky-500/30',
      icon: <Info className="w-5 h-5 text-sky-500" />,
      text: 'text-sky-800 dark:text-sky-300'
    }
  }[type] || styles.success;

  return (
    <div className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md shadow-lg animate-slide-up ${styles.bg}`}>
      <div className="flex-shrink-0 mt-0.5">{styles.icon}</div>
      <div className={`flex-1 text-sm font-medium ${styles.text}`}>{message}</div>
      <button 
        onClick={onClose} 
        className="flex-shrink-0 hover:bg-black/5 dark:hover:bg-white/5 p-1 rounded-lg transition-colors"
      >
        <X className="w-4 h-4 opacity-50 hover:opacity-100 dark:text-white" />
      </button>
    </div>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
