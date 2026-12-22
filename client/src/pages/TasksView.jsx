import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Calendar,
  Tag,
  Search
} from 'lucide-react';
import { api } from '../services/api';

const TasksView = () => {
  const [tasks, setTasks] = useState([]);
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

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
    const matchesQuery =
      (t.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPriority && matchesStatus && matchesQuery;
  });

  const getPriorityColor = (p) => {
    if (p === 'high') return 'var(--negative)';
    if (p === 'medium') return 'var(--warning)';
    return 'var(--positive)';
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium text-[var(--text-primary)] tracking-[-0.01em]">
            Tasks
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)] mt-1">
            Organize agenda items and priorities
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="btn-primary self-start sm:self-auto"
        >
          <Plus size={16} strokeWidth={1.5} />
          <span>Add task</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="surface-card p-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            strokeWidth={1.5}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="field-input pl-9 h-9 text-[13px]"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filter by status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="field-input h-9 py-0 px-3 text-[13px] w-36"
          >
            <option value="all">All status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="field-input h-9 py-0 px-3 text-[13px] w-36"
          >
            <option value="all">All priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-2">
        {filteredTasks.length === 0 ? (
          <div className="surface-card p-12 text-center space-y-2">
            <CheckSquare size={24} strokeWidth={1.5} className="text-[var(--text-muted)] mx-auto" />
            <p className="text-[14px] font-medium text-[var(--text-primary)]">
              No tasks found
            </p>
            <p className="text-[13px] text-[var(--text-muted)]">
              Create a task above or ask JARVIS in chat
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const taskId = task.id || task._id;
            return (
              <div
                key={taskId}
                className={`surface-card px-4 py-3 flex items-center justify-between gap-4 transition-opacity ${
                  task.completed ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleToggleComplete(task)}
                    aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                    className="mt-0.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0"
                  >
                    {task.completed ? (
                      <CheckSquare size={16} strokeWidth={1.5} className="text-[var(--positive)]" />
                    ) : (
                      <Square size={16} strokeWidth={1.5} />
                    )}
                  </button>

                  <div className="min-w-0 space-y-1">
                    <h3
                      className={`text-[14px] font-medium text-[var(--text-primary)] ${
                        task.completed ? 'line-through text-[var(--text-muted)]' : ''
                      }`}
                    >
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="text-[13px] text-[var(--text-secondary)]">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-[12px] text-[var(--text-muted)]">
                      {task.dueDate && (
                        <span className="inline-flex items-center gap-1.5 font-mono-num">
                          <Calendar size={14} strokeWidth={1.5} />
                          <span>{task.dueDate}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <Tag size={14} strokeWidth={1.5} />
                        <span>{task.category || 'General'}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-mono-num px-2.5 py-1 rounded-md bg-[var(--bg-deep)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: getPriorityColor(task.priority) }}
                    />
                    {task.priority}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleDeleteTask(taskId)}
                    className="btn-ghost h-8 w-8 px-0 text-[var(--text-muted)] hover:text-[var(--negative)]"
                    title="Delete task"
                  >
                    <Trash2 size={16} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="surface-card w-full max-w-md p-6 space-y-5 border-[var(--border-strong)]">
            <h2 className="text-[18px] font-medium text-[var(--text-primary)]">
              Add task
            </h2>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[13px] text-[var(--text-secondary)]">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Review API endpoints"
                  className="field-input"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] text-[var(--text-secondary)]">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional details"
                  className="field-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[13px] text-[var(--text-secondary)]">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="field-input text-[13px]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] text-[var(--text-secondary)]">
                    Due date
                  </label>
                  <input
                    type="text"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    placeholder="2026-12-25"
                    className="field-input text-[13px]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save task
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
