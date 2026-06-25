import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { User, Lock, Key, ArrowRight, UserPlus } from 'lucide-react';
import ProjectLogo from './ProjectLogo';

const Login = () => {
  const { login, register } = useAuth();
  const { showToast } = useToast();

  // Mode: 'login' | 'register'
  const [mode, setMode] = useState('login');
  
  // Fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const tempErrors = {};
    const trimmedUser = username.trim();

    if (!trimmedUser) {
      tempErrors.username = 'Username is required.';
    } else if (trimmedUser.length < 3) {
      tempErrors.username = 'Username must be at least 3 characters.';
    } else if (trimmedUser.length > 20) {
      tempErrors.username = 'Username must not exceed 20 characters.';
    }

    if (!password) {
      tempErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters.';
    }

    if (mode === 'register') {
      if (password !== confirmPassword) {
        tempErrors.confirmPassword = 'Passwords do not match.';
      }
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (mode === 'login') {
        await login(username.trim(), password);
        showToast(`Welcome back, ${username}!`, 'success');
      } else {
        await register(username.trim(), password);
        showToast('Registration successful! Welcome to the portal.', 'success');
      }
    } catch (err) {
      console.error('[Auth Error]', err);
      if (err.validationErrors) {
        setErrors(err.validationErrors);
        Object.values(err.validationErrors).forEach(msg => showToast(msg, 'warning'));
      } else {
        showToast(err.message || 'Authentication failed. Please try again.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode(prev => (prev === 'login' ? 'register' : 'login'));
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setErrors({});
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-300">
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl rounded-full animate-pulse-subtle" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-brand-500/10 dark:bg-brand-500/5 blur-3xl rounded-full" />

      {/* Main glass card */}
      <div className="glass-panel w-full max-w-md p-8 rounded-3xl border shadow-xl z-10 transition-all duration-300">
        
        {/* Header Title */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-gradient-to-tr from-brand-600 to-indigo-500 rounded-2xl text-white shadow-lg shadow-brand-500/20 mb-3 hover:scale-105 transition-transform">
            <ProjectLogo className="w-7 h-7" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Apex Task Portal
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
            {mode === 'login' 
              ? 'Sign in to access your mini-project dashboards.' 
              : 'Register your account to manage your academic deliverables.'}
          </p>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Username */}
          <div>
            <label htmlFor="username-input" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-slate-400 dark:text-slate-500" />
              <input
                id="username-input"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g., harsh_student"
                disabled={loading}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none dark:text-white glass-input ${
                  errors.username ? 'border-rose-500/50 focus:border-rose-500' : ''
                }`}
              />
            </div>
            {errors.username && (
              <p className="mt-1 text-xs font-semibold text-rose-500 animate-fadeIn">{errors.username}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password-input" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400 dark:text-slate-500" />
              <input
                id="password-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                disabled={loading}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none dark:text-white glass-input ${
                  errors.password ? 'border-rose-500/50 focus:border-rose-500' : ''
                }`}
              />
            </div>
            {errors.password && (
              <p className="mt-1 text-xs font-semibold text-rose-500 animate-fadeIn">{errors.password}</p>
            )}
          </div>

          {/* Confirm Password (Register Mode only) */}
          {mode === 'register' && (
            <div className="animate-slide-up">
              <label htmlFor="confirm-pass-input" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Key className="absolute left-3 top-3 w-4 h-4 text-slate-400 dark:text-slate-500" />
                <input
                  id="confirm-pass-input"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••"
                  disabled={loading}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none dark:text-white glass-input ${
                    errors.confirmPassword ? 'border-rose-500/50 focus:border-rose-500' : ''
                  }`}
                />
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs font-semibold text-rose-500 animate-fadeIn">{errors.confirmPassword}</p>
              )}
            </div>
          )}

          {/* Submit Action */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-md shadow-brand-500/10 hover:shadow-lg hover:shadow-brand-500/20 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : mode === 'login' ? (
              <>
                Sign In
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                Create Account
                <UserPlus className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Toggles */}
        <div className="mt-6 text-center text-sm border-t border-slate-200/50 dark:border-slate-800/40 pt-5">
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            {mode === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
            <button
              onClick={switchMode}
              disabled={loading}
              className="text-brand-600 dark:text-brand-400 font-bold hover:underline transition-colors focus:outline-none"
            >
              {mode === 'login' ? 'Sign Up' : 'Log In'}
            </button>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;
