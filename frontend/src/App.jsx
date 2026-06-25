import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, Plus, ArrowUpDown, Filter, 
  RotateCcw, FileText, RefreshCw, X, LogOut, User as UserIcon
} from 'lucide-react';
import { useToast } from './context/ToastContext';
import { useAuth } from './context/AuthContext';
import { tasksApi } from './services/api';

// Components
import DashboardStats from './components/DashboardStats';
import TaskCard from './components/TaskCard';
import TaskModal from './components/TaskModal';
import ConfirmationModal from './components/ConfirmationModal';
import ThemeToggle from './components/ThemeToggle';
import ExplorerPanel from './components/ExplorerPanel';
import ProjectLogo from './components/ProjectLogo';
import Login from './components/Login';

const App = () => {
  const { showToast } = useToast();
  const { user, logout, loading: authLoading } = useAuth();
  
  // State
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Search & Filter States
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest'
  const [activePage, setActivePage] = useState('overview');

  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);

  // Fetch tasks and statistics
  const fetchData = useCallback(async (isRefresh = false) => {
    if (!user) return; // Wait for login

    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const params = {
        search: debouncedSearch,
        status: statusFilter || undefined,
        sort: sortBy
      };

      const [tasksRes, statsRes] = await Promise.all([
        tasksApi.getAll(params),
        tasksApi.getStats()
      ]);

      setTasks(tasksRes.data || []);
      setStats(statsRes.data || { total: 0, pending: 0, inProgress: 0, completed: 0 });
    } catch (error) {
      console.error('Fetch error:', error);
      showToast(error.message || 'Failed to load task portal data.', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [debouncedSearch, statusFilter, sortBy, showToast, user]);

  // Load data initially and on dependency changes
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle Save (Create or Update)
  const handleSaveTask = async (taskData) => {
    setActionLoading(true);
    try {
      if (selectedTask) {
        // Edit Task
        const res = await tasksApi.update(selectedTask.id, taskData);
        showToast(res.message || 'Task updated successfully!', 'success');
      } else {
        // Create Task
        const res = await tasksApi.create(taskData);
        showToast(res.message || 'Task created successfully!', 'success');
      }
      setIsTaskModalOpen(false);
      setSelectedTask(null);
      fetchData();
    } catch (error) {
      console.error('Save error:', error);
      if (error.validationErrors) {
        Object.values(error.validationErrors).forEach(msg => {
          showToast(msg, 'warning');
        });
      } else {
        showToast(error.message || 'Failed to save task.', 'error');
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Delete
  const handleDeleteTask = async () => {
    if (!selectedTask) return;
    setActionLoading(true);
    try {
      const res = await tasksApi.delete(selectedTask.id);
      showToast(res.message || 'Task deleted successfully!', 'success');
      setIsDeleteModalOpen(false);
      setSelectedTask(null);
      fetchData();
    } catch (error) {
      console.error('Delete error:', error);
      showToast(error.message || 'Failed to delete task.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Clear filters
  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setSortBy('newest');
    showToast('Filters cleared', 'info');
  };

  const handleLogout = () => {
    logout();
    showToast('Logged out successfully. See you again!', 'success');
  };

  // Loading Screen for Authentication Checks
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] flex flex-col items-center justify-center gap-4 transition-colors duration-300">
        <div className="relative">
          <div className="absolute inset-0 bg-brand-500/10 dark:bg-brand-500/5 blur-xl rounded-full scale-150 animate-pulse-subtle" />
          <div className="relative w-12 h-12 rounded-2xl border border-brand-500/30 flex items-center justify-center">
            <span className="w-6 h-6 border-3 border-brand-600 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
        <p className="text-xs sm:text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest animate-pulse-subtle">
          Verifying Credential Session...
        </p>
      </div>
    );
  }

  // Redirect to Sign In if no user session is present
  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen pb-16 transition-colors duration-300">
      {/* Navbar */}
      <nav className="glass-panel border-b border-slate-200/60 dark:border-slate-800/40 sticky top-0 z-40 px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="p-2 bg-gradient-to-tr from-brand-600 to-indigo-500 rounded-xl text-white shadow-md shadow-brand-500/20">
              <ProjectLogo className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                Apex Task Portal
              </h1>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider block -mt-0.5">
                Project Explorer & Workspace
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Profile Dropdown / Username and Logout */}
            <div className="flex items-center gap-1 bg-white/40 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 py-1 pl-2.5 pr-1.5 rounded-xl">
              <div className="flex items-center gap-1.5 pr-2 border-r border-slate-200/50 dark:border-slate-800/80">
                <UserIcon className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate max-w-[90px] sm:max-w-xs">
                  {user.username}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="p-1 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-450 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Main Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-8">
        <div className="grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
          <ExplorerPanel stats={stats} tasks={tasks} activePage={activePage} onNavigate={setActivePage} />

          <div className="space-y-8">
            {activePage === 'overview' && (
              <>
                <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800/80">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                      Project Dashboard
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      Create, trace, and manage your student mini-project milestones and assignments.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => fetchData(true)}
                      disabled={refreshing || loading}
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-700 dark:hover:text-slate-200 transition-all flex items-center justify-center disabled:opacity-50"
                      title="Refresh Portal"
                    >
                      <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                    </button>

                    <button
                      onClick={() => {
                        setSelectedTask(null);
                        setIsTaskModalOpen(true);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-md shadow-brand-500/10 hover:shadow-lg hover:shadow-brand-500/20 active:scale-98 transition-all flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Task
                    </button>
                  </div>
                </section>

                <section>
                  <DashboardStats stats={stats} isLoading={loading} />
                </section>

                <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                  <div className="glass-panel border rounded-2xl p-4 sm:p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Workspace Overview</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">A focused overview for your mini-project delivery.</p>
                      </div>
                      <div className="rounded-full bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-600 dark:text-brand-400">
                        Live workspace
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {[
                        { label: 'Active tasks', value: stats.total - stats.completed, accent: 'from-brand-500 to-indigo-500' },
                        { label: 'Completed', value: stats.completed, accent: 'from-emerald-500 to-green-500' },
                        { label: 'Pending', value: stats.pending, accent: 'from-amber-500 to-orange-500' }
                      ].map((item) => (
                        <div key={item.label} className="rounded-2xl border border-slate-200/70 dark:border-slate-800/70 bg-white/60 dark:bg-slate-900/40 p-3">
                          <div className={`h-2 w-16 rounded-full bg-gradient-to-r ${item.accent}`} />
                          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{item.value}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-panel border rounded-2xl p-4 sm:p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Quick Jump</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Open the task view or milestone page instantly.</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {['tasks', 'milestones', 'insights'].map((page) => (
                        <button
                          key={page}
                          onClick={() => setActivePage(page)}
                          className="rounded-full border border-slate-200 dark:border-slate-800 bg-white/50 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:bg-slate-900/40 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          {page === 'tasks' ? 'Task Workspace' : page === 'milestones' ? 'Milestones' : 'Insights'}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              </>
            )}

            {activePage === 'tasks' && (
              <>
                <section className="glass-panel border rounded-2xl p-5 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Task Workspace</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Search, sort, and manage your project tasks in one place.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedTask(null);
                        setIsTaskModalOpen(true);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-md shadow-brand-500/10 hover:shadow-lg hover:shadow-brand-500/20 transition-all flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Task
                    </button>
                  </div>
                </section>

                <section className="glass-panel border p-4 sm:p-5 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm dark:shadow-black/5">
                  <div className="relative w-full md:max-w-md">
                    <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-400 dark:text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search tasks by title or details..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full pl-10 pr-9 py-2 rounded-xl text-sm border focus:outline-none dark:text-white glass-input"
                    />
                    {search && (
                      <button
                        onClick={() => setSearch('')}
                        className="absolute right-3 top-2.5 p-0.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                    <div className="flex items-center gap-2 flex-1 md:flex-initial min-w-[140px]">
                      <Filter className="w-4 h-4 text-slate-400 dark:text-slate-500 flex-shrink-0" />
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl text-sm border focus:outline-none dark:text-white glass-input"
                      >
                        <option value="">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2 flex-1 md:flex-initial min-w-[150px]">
                      <ArrowUpDown className="w-4 h-4 text-slate-400 dark:text-slate-500 flex-shrink-0" />
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl text-sm border focus:outline-none dark:text-white glass-input"
                      >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                      </select>
                    </div>

                    {(search || statusFilter || sortBy !== 'newest') && (
                      <button
                        onClick={handleResetFilters}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/30 dark:bg-slate-900/30 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 transition-all w-full sm:w-auto justify-center"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Clear
                      </button>
                    )}
                  </div>
                </section>

                <section className="min-h-[300px]">
                  {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {[1, 2, 3].map((n) => (
                        <div key={n} className="glass-panel border p-5 rounded-2xl flex flex-col justify-between h-[180px] shadow-sm">
                          <div>
                            <div className="flex justify-between items-center gap-4">
                              <div className="h-5 w-2/3 rounded skeleton" />
                              <div className="h-5 w-20 rounded-full skeleton" />
                            </div>
                            <div className="space-y-2 mt-4">
                              <div className="h-3 w-full rounded skeleton" />
                              <div className="h-3 w-5/6 rounded skeleton" />
                            </div>
                          </div>
                          <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800/80 mt-auto">
                            <div className="h-3.5 w-28 rounded skeleton" />
                            <div className="flex gap-2">
                              <div className="h-7 w-7 rounded skeleton" />
                              <div className="h-7 w-7 rounded skeleton" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : tasks.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {tasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onEdit={() => {
                            setSelectedTask(task);
                            setIsTaskModalOpen(true);
                          }}
                          onDelete={() => {
                            setSelectedTask(task);
                            setIsDeleteModalOpen(true);
                          }}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="glass-panel border rounded-2xl p-12 text-center flex flex-col items-center justify-center shadow-sm max-w-2xl mx-auto animate-fade-in">
                      <div className="relative mb-5">
                        <div className="absolute inset-0 bg-brand-500/10 dark:bg-brand-500/5 blur-xl rounded-full scale-150 animate-pulse-subtle" />
                        <div className="relative p-5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl border border-indigo-100/50 dark:border-indigo-950/20">
                          <FileText className="w-10 h-10" />
                        </div>
                      </div>

                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        {search || statusFilter ? 'No tasks match your filters' : 'Task list is empty'}
                      </h3>

                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
                        {search || statusFilter
                          ? 'We couldn\'t find any project tasks matching your search or filters. Try adjusting them or clear filters.'
                          : 'Start planning your mini-project by dividing it into actionable tasks. Create your first task to get started.'}
                      </p>

                      <div className="mt-6 flex items-center justify-center gap-3">
                        {search || statusFilter ? (
                          <button
                            onClick={handleResetFilters}
                            className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition-all flex items-center gap-2"
                          >
                            <RotateCcw className="w-4 h-4" />
                            Reset Search & Filters
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedTask(null);
                              setIsTaskModalOpen(true);
                            }}
                            className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-md shadow-brand-500/10 hover:shadow-lg transition-all flex items-center gap-2"
                          >
                            <Plus className="w-4.5 h-4.5" />
                            Create First Task
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </section>
              </>
            )}

            {activePage === 'milestones' && (
              <section className="glass-panel border rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3 mb-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Milestones</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track the deadlines and focus areas that matter most.</p>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {[...tasks]
                    .filter((task) => task.status !== 'Completed')
                    .sort((a, b) => new Date(a.deadline || 0) - new Date(b.deadline || 0))
                    .slice(0, 6)
                    .map((task) => (
                      <div key={task.id} className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-800/70 dark:bg-slate-900/40">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-semibold text-slate-900 dark:text-white">{task.title}</h3>
                          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                            {task.status}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{task.description || 'Keep momentum going on this milestone.'}</p>
                        <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                          Deadline: {task.deadline ? new Date(task.deadline).toLocaleDateString() : 'No deadline'}
                        </p>
                      </div>
                    ))}
                </div>
              </section>
            )}

            {activePage === 'insights' && (
              <section className="glass-panel border rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3 mb-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Insights</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Understand your workload and progress at a glance.</p>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {[
                    { label: 'Total tasks', value: stats.total, accent: 'from-brand-500 to-indigo-500' },
                    { label: 'Completed', value: stats.completed, accent: 'from-emerald-500 to-green-500' },
                    { label: 'In Progress', value: stats.inProgress, accent: 'from-amber-500 to-orange-500' },
                    { label: 'Pending', value: stats.pending, accent: 'from-slate-500 to-slate-400' }
                  ].map((item) => (
                    <div key={item.label} className="rounded-2xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-800/70 dark:bg-slate-900/40">
                      <div className={`h-2 w-16 rounded-full bg-gradient-to-r ${item.accent}`} />
                      <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{item.value}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      {/* Task Modal for creation/editing */}
      <TaskModal
        isOpen={isTaskModalOpen}
        task={selectedTask}
        isLoading={actionLoading}
        onClose={() => {
          setIsTaskModalOpen(false);
          setSelectedTask(null);
        }}
        onSave={handleSaveTask}
      />

      {/* Confirmation Modal for delete */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        title="Delete Project Task"
        message={`Are you sure you want to delete "${selectedTask?.title}"? This task will be permanently removed from the dashboard stats.`}
        isLoading={actionLoading}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedTask(null);
        }}
        onConfirm={handleDeleteTask}
      />
    </div>
  );
};

export default App;
