import React, { useState, useEffect } from 'react';
import {
  Brain,
  Plus,
  Trash2,
  Search,
  Key,
  Shield,
  Layers,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';

const MemoryView = () => {
  const [memories, setMemories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Modal form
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
    if (window.confirm('Are you sure you want to clear all stored long-term memories?')) {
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
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-white flex items-center gap-3">
            <Brain className="w-7 h-7 text-[var(--cyan-primary)]" />
            <span>JARVIS LONG-TERM MEMORY ENGINE</span>
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Store facts, preferences, and personal details. Memory items are automatically injected into AI prompts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {memories.length > 0 && (
            <button
              onClick={handleClearAll}
              className="hud-btn-ghost text-xs py-2 px-3 text-rose-400 border-rose-500/30"
            >
              CLEAR ALL
            </button>
          )}

          <button onClick={() => setShowModal(true)} className="hud-btn text-xs py-2 px-4">
            <Plus className="w-4 h-4" />
            <span>STORE MEMORY</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="hud-panel p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--text-dim)]" />
          <input
            type="text"
            placeholder="Search memories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="hud-input pl-9 py-2 text-xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-xs font-sub text-[var(--text-muted)]">Category:</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="hud-input py-1.5 px-3 text-xs bg-slate-900 w-40"
          >
            <option value="all">All Categories</option>
            <option value="preference">Preferences</option>
            <option value="fact">Facts</option>
            <option value="work">Work & Projects</option>
            <option value="personal">Personal</option>
            <option value="general">General</option>
          </select>
        </div>
      </div>

      {/* Memory Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMemories.length === 0 ? (
          <div className="col-span-full hud-panel p-12 text-center space-y-3">
            <Brain className="w-12 h-12 text-slate-700 mx-auto" />
            <p className="font-hud text-sm text-[var(--text-muted)]">NO STORED MEMORIES</p>
            <p className="text-xs text-[var(--text-dim)] max-w-sm mx-auto">
              You can say "Remember that my favorite language is Java" in chat, or add a memory above.
            </p>
          </div>
        ) : (
          filteredMemories.map((mem) => {
            const memId = mem.id || mem._id;
            return (
              <div key={memId} className="hud-panel p-4 flex flex-col justify-between space-y-3 bg-black/40">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-hud uppercase px-2 py-0.5 rounded bg-[var(--cyan-primary)]/10 text-[var(--cyan-primary)] border border-[var(--border-cyan)]">
                      {mem.category || 'general'}
                    </span>

                    <button
                      onClick={() => handleDelete(memId)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h4 className="font-hud font-semibold text-sm text-white flex items-center gap-1.5 pt-1">
                    <Key className="w-3.5 h-3.5 text-[var(--cyan-primary)]" />
                    <span>{mem.key}</span>
                  </h4>

                  <p className="text-xs text-slate-300 font-sub leading-relaxed pt-1 bg-slate-900/60 p-2.5 rounded border border-slate-800">
                    "{mem.value}"
                  </p>
                </div>

                <div className="text-[10px] font-sub text-[var(--text-dim)] flex items-center justify-between border-t border-slate-800 pt-2">
                  <span>Source: {mem.source || 'user_explicit'}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="hud-panel w-full max-w-md p-6 space-y-4 border-[var(--border-cyan)]">
            <h3 className="font-hud font-bold text-lg text-white">STORE LONG-TERM MEMORY</h3>

            <form onSubmit={handleAddMemory} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-sub text-[var(--text-muted)]">Memory Key / Topic *</label>
                <input
                  type="text"
                  required
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="e.g. Favorite Programming Language"
                  className="hud-input text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-sub text-[var(--text-muted)]">Memory Content / Value *</label>
                <textarea
                  rows="3"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="e.g. Java and Spring Boot framework"
                  className="hud-input text-sm"
                ></textarea>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-sub text-[var(--text-muted)]">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="hud-input text-xs bg-slate-900"
                >
                  <option value="preference">Preference</option>
                  <option value="fact">Fact</option>
                  <option value="work">Work & Projects</option>
                  <option value="personal">Personal</option>
                  <option value="general">General</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="hud-btn-ghost text-xs py-2 px-4"
                >
                  CANCEL
                </button>
                <button type="submit" className="hud-btn text-xs py-2 px-4">
                  SAVE MEMORY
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
