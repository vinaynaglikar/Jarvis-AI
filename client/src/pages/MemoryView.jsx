import React, { useState, useEffect } from 'react';
import {
  Brain,
  Plus,
  Trash2,
  Search
} from 'lucide-react';
import { api } from '../services/api';

const MemoryView = () => {
  const [memories, setMemories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [showModal, setShowModal] = useState(false);
  const [key, setKey] = useState('');
  const [value, setValue] = useState('');
  const [category, setCategory] = useState('preference');

  useEffect(() => {
    loadMemories();
  }, []);

  const loadMemories = async () => {
    try {
      const data = await api.getMemories();
      setMemories(data.memories || []);
    } catch (err) {
      console.warn('Error loading memories:', err.message);
    }
  };

  const handleAddMemory = async (e) => {
    e.preventDefault();
    if (!key.trim() || !value.trim()) return;

    try {
      await api.addMemory(key, value, category);
      setKey('');
      setValue('');
      setShowModal(false);
      loadMemories();
    } catch (err) {
      console.error('Error adding memory:', err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteMemory(id);
      setMemories(memories.filter((m) => (m.id || m._id) !== id));
    } catch (err) {
      console.error('Error deleting memory:', err.message);
    }
  };

  const handleClearAll = async () => {
    if (window.confirm('Clear all stored long-term memories?')) {
      try {
        await api.clearMemories();
        setMemories([]);
      } catch (err) {
        console.error('Error clearing memories:', err.message);
      }
    }
  };

  const filteredMemories = memories.filter((m) => {
    const matchesCat = selectedCategory === 'all' || m.category === selectedCategory;
    const matchesQuery =
      (m.key || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.value || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium text-[var(--text-primary)] tracking-[-0.01em]">
            Memory
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)] mt-1">
            Persistent facts and preferences injected into prompts
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {memories.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="btn-secondary text-[var(--negative)]"
            >
              Clear all
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="btn-primary"
          >
            <Plus size={16} strokeWidth={1.5} />
            <span>Store memory</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="surface-card p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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

        <select
          aria-label="Filter by category"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="field-input h-9 py-0 px-3 text-[13px] sm:w-44"
        >
          <option value="all">All categories</option>
          <option value="preference">Preferences</option>
          <option value="fact">Facts</option>
          <option value="work">Work & projects</option>
          <option value="personal">Personal</option>
          <option value="general">General</option>
        </select>
      </div>

      {/* Memory Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMemories.length === 0 ? (
          <div className="col-span-full surface-card p-12 text-center space-y-2">
            <Brain size={24} strokeWidth={1.5} className="text-[var(--text-muted)] mx-auto" />
            <p className="text-[14px] font-medium text-[var(--text-primary)]">
              No stored memories
            </p>
            <p className="text-[13px] text-[var(--text-muted)] max-w-sm mx-auto">
              Tell JARVIS to remember a preference in chat or store an entry above
            </p>
          </div>
        ) : (
          filteredMemories.map((mem) => {
            const memId = mem.id || mem._id;
            return (
              <div
                key={memId}
                className="surface-card p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-mono-num px-2 py-0.5 rounded-md bg-[var(--bg-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                      {mem.category || 'general'}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDelete(memId)}
                      className="btn-ghost h-7 w-7 px-0 text-[var(--text-muted)] hover:text-[var(--negative)]"
                      title="Delete memory"
                    >
                      <Trash2 size={14} strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-[14px] font-medium text-[var(--text-primary)]">
                      {mem.key}
                    </h3>
                    <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed bg-[var(--bg-deep)] border border-[var(--border-subtle)] rounded-lg p-3">
                      {mem.value}
                    </p>
                  </div>
                </div>

                <div className="text-[12px] font-mono-num text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
                  Source: {mem.source || 'user_explicit'}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="surface-card w-full max-w-md p-6 space-y-5 border-[var(--border-strong)]">
            <h2 className="text-[18px] font-medium text-[var(--text-primary)]">
              Store memory
            </h2>

            <form onSubmit={handleAddMemory} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[13px] text-[var(--text-secondary)]">
                  Key
                </label>
                <input
                  type="text"
                  required
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="Primary editor"
                  className="field-input"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] text-[var(--text-secondary)]">
                  Value
                </label>
                <textarea
                  rows="3"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="VS Code with dark theme"
                  className="field-input"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] text-[var(--text-secondary)]">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="field-input text-[13px]"
                >
                  <option value="preference">Preference</option>
                  <option value="fact">Fact</option>
                  <option value="work">Work & projects</option>
                  <option value="personal">Personal</option>
                  <option value="general">General</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save memory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemoryView;
