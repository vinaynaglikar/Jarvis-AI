import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Calendar,
  Tag,
  AlertCircle,
  Filter,
  Search
} from 'lucide-react';
import { api } from '../services/api';

const TasksView = () => {
  const [tasks, setTasks] = useState([]);
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // New task form state
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState('General');

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const data = await api.getTasks();
      setTasks(data.tasks || []);
    } catch (err) {
      console.warn('Error loading tasks:', err.message);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      await api.createTask({ title, description, priority, dueDate, category });
      setTitle('');
      setDescription('');
      setDueDate('');
      setShowAddModal(false);
      loadTasks();
    } catch (err) {
      console.error('Error creating task:', err.message);
    }
  };

  const handleToggleComplete = async (task) => {
    const taskId = task.id || task._id;
    try {
      await api.updateTask(taskId, { completed: !task.completed });
      loadTasks();
    } catch (err) {
      console.error('Error updating task:', err.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await api.deleteTask(taskId);
      setTasks(tasks.filter((t) => (t.id || t._id) !== taskId));
    } catch (err) {
      console.error('Error deleting task:', err.message);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    const matchesPriority = filterPriority === 'all' || t.priority === filterPriority;
    const matchesStatus =
      filterStatus === 'all'
        ? true
        : filterStatus === 'completed'
        ? t.completed
        : !t.completed;
    const matchesQuery = (t.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPriority && matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header & Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-white flex items-center gap-3">
            <CheckSquare className="w-7 h-7 text-purple-400" />
            <span>JARVIS AGENDA & TASKS</span>
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Organize personal tasks and priorities. JARVIS can also add tasks via voice or chat!
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="hud-btn text-xs py-2 px-4"
        >
          <Plus className="w-4 h-4" />
          <span>ADD NEW TASK</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="hud-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--text-dim)]" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="hud-input pl-9 py-2 text-xs"
          />
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 font-sub text-[var(--text-muted)]">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="hud-input py-1.5 px-3 text-xs bg-slate-900 w-32"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="hud-input py-1.5 px-3 text-xs bg-slate-900 w-32"
          >
            <option value="all">All Priority</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium</option>
            <option value="low">Low Priority</option>
          </select>
        </div>
      </div>

      {/* Task List Grid */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="hud-panel p-12 text-center space-y-3">
            <CheckSquare className="w-12 h-12 text-slate-700 mx-auto" />
            <p className="font-hud text-sm text-[var(--text-muted)]">NO TASKS FOUND</p>
            <p className="text-xs text-[var(--text-dim)]">
              You have no matching tasks in your agenda.
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const taskId = task.id || task._id;
            return (
              <div
                key={taskId}
                className={`hud-panel p-4 flex items-center justify-between gap-4 transition-all ${
                  task.completed ? 'opacity-60 bg-black/40' : ''
                }`}
              >
                <div className="flex items-start gap-3 flex-1">
                  <button
                    onClick={() => handleToggleComplete(task)}
                    className="mt-1 text-slate-400 hover:text-[var(--cyan-primary)] transition-colors"
                  >
                    {task.completed ? (
                      <CheckSquare className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>

                  <div className="space-y-1">
                    <h4 className={`font-semibold text-sm text-white ${task.completed ? 'line-through text-slate-400' : ''}`}>
                      {task.title}
                    </h4>
                    {task.description && (
                      <p className="text-xs text-[var(--text-muted)]">{task.description}</p>
                    )}

                    <div className="flex items-center gap-3 text-[11px] font-sub text-[var(--text-dim)] pt-1">
                      {task.dueDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-cyan-400" />
                          <span>Due: {task.dueDate}</span>
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Tag className="w-3 h-3 text-purple-400" />
                        <span>{task.category}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-[10px] font-hud uppercase px-2.5 py-1 rounded border font-bold ${
                      task.priority === 'high'
                        ? 'bg-rose-950/60 border-rose-700 text-rose-300'
                        : task.priority === 'medium'
                        ? 'bg-amber-950/60 border-amber-700 text-amber-300'
                        : 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
                    }`}
                  >
                    {task.priority}
                  </span>

                  <button
                    onClick={() => handleDeleteTask(taskId)}
                    className="text-slate-500 hover:text-rose-400 p-1.5 rounded transition-colors"
                    title="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Form for Add Task */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="hud-panel w-full max-w-md p-6 space-y-4 border-[var(--border-cyan)]">
            <h3 className="font-hud font-bold text-lg text-white">ADD NEW AGENDA TASK</h3>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-sub text-[var(--text-muted)]">Task Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Study Java Collections"
                  className="hud-input text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-sub text-[var(--text-muted)]">Description</label>
                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add context or notes..."
                  className="hud-input text-sm"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-sub text-[var(--text-muted)]">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="hud-input text-xs bg-slate-900"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-sub text-[var(--text-muted)]">Due Date</label>
                  <input
                    type="text"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    placeholder="e.g. Tomorrow or 2026-10-05"
                    className="hud-input text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="hud-btn-ghost text-xs py-2 px-4"
                >
                  CANCEL
                </button>
                <button type="submit" className="hud-btn text-xs py-2 px-4">
                  SAVE TASK
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TasksView;
