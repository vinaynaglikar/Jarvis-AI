import React, { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Pin,
  Tag,
  Search,
  BookOpen,
  Edit2
} from 'lucide-react';
import { marked } from 'marked';
import { api } from '../services/api';

const NotesView = () => {
  const [notes, setNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNote, setSelectedNote] = useState(null);

  // Modal form
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [tags, setTags] = useState('');

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const data = await api.getNotes();
      const n = data.notes || [];
      setNotes(n);
      if (n.length > 0 && !selectedNote) {
        setSelectedNote(n[0]);
      }
    } catch (err) {
      console.warn('Error loading notes:', err.message);
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setCategory('General');
    setTags('');
    setShowModal(true);
  };

  const handleOpenEdit = (note) => {
    setEditingId(note.id || note._id);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category || 'General');
    setTags(Array.isArray(note.tags) ? note.tags.join(', ') : '');
    setShowModal(true);
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const formattedTags = tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      if (editingId) {
        const updated = await api.updateNote(editingId, {
          title,
          content,
          category,
          tags: formattedTags
        });
        setSelectedNote(updated.note);
      } else {
        const created = await api.createNote({
          title,
          content,
          category,
          tags: formattedTags
        });
        setSelectedNote(created.note);
      }
      setShowModal(false);
      loadNotes();
    } catch (err) {
      console.error('Error saving note:', err.message);
    }
  };

  const handleDeleteNote = async (noteId, e) => {
    e?.stopPropagation();
    try {
      await api.deleteNote(noteId);
      const updated = notes.filter((n) => (n.id || n._id) !== noteId);
      setNotes(updated);
      if (selectedNote && (selectedNote.id || selectedNote._id) === noteId) {
        setSelectedNote(updated.length > 0 ? updated[0] : null);
      }
    } catch (err) {
      console.error('Error deleting note:', err.message);
    }
  };

  const filteredNotes = notes.filter(
    (n) =>
      (n.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (n.content || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (n.category || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderMarkdown = (text) => {
    try {
      return { __html: marked.parse(text || '') };
    } catch (err) {
      return { __html: text };
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-white flex items-center gap-3">
            <FileText className="w-7 h-7 text-emerald-400" />
            <span>JARVIS KNOWLEDGE NOTES</span>
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Store markdown documentation. JARVIS references these notes as contextual intelligence!
          </p>
        </div>

        <button onClick={handleOpenAdd} className="hud-btn text-xs py-2 px-4">
          <Plus className="w-4 h-4" />
          <span>NEW NOTE</span>
        </button>
      </div>

      {/* Main split grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px]">
        {/* Left Column (Notes List & Search) */}
        <div className="hud-panel p-4 flex flex-col h-full">
          <div className="relative mb-3">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[var(--text-dim)]" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="hud-input pl-8 py-2 text-xs"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredNotes.length === 0 ? (
              <div className="text-center py-10 text-xs text-[var(--text-dim)] font-sub">
                No notes found.
              </div>
            ) : (
              filteredNotes.map((note) => {
                const noteId = note.id || note._id;
                const isSelected = selectedNote && (selectedNote.id || selectedNote._id) === noteId;

                return (
                  <div
                    key={noteId}
                    onClick={() => setSelectedNote(note)}
                    className={`group p-3 rounded-lg border text-xs cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[var(--cyan-primary)]/15 border-[var(--border-cyan)] text-white'
                        : 'bg-black/30 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold font-sub text-sm mb-1">
                      <span className="truncate pr-2">{note.title}</span>
                      <button
                        onClick={(e) => handleDeleteNote(noteId, e)}
                        className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-[11px] text-[var(--text-dim)] line-clamp-2">
                      {note.content}
                    </p>

                    <div className="mt-2 flex items-center justify-between text-[10px] text-emerald-400 font-sub">
                      <span>{note.category || 'General'}</span>
                      {note.tags && note.tags.length > 0 && (
                        <span className="text-slate-500">#{note.tags[0]}</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column (Note Content Preview) */}
        <div className="md:col-span-2 hud-panel p-6 flex flex-col h-full overflow-hidden">
          {selectedNote ? (
            <div className="flex flex-col h-full space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-muted)]">
                <div>
                  <h2 className="text-xl font-hud font-bold text-white">{selectedNote.title}</h2>
                  <span className="text-xs font-sub text-[var(--cyan-primary)]">{selectedNote.category}</span>
                </div>

                <button
                  onClick={() => handleOpenEdit(selectedNote)}
                  className="hud-btn-ghost text-xs py-1.5 px-3 flex items-center gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>EDIT NOTE</span>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-2">
                <div
                  className="markdown-body"
                  dangerouslySetInnerHTML={renderMarkdown(selectedNote.content)}
                />
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[var(--text-dim)] space-y-2">
              <BookOpen className="w-12 h-12 text-slate-700" />
              <p className="font-hud text-sm">SELECT A NOTE TO VIEW</p>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Note Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="hud-panel w-full max-w-lg p-6 space-y-4 border-[var(--border-cyan)]">
            <h3 className="font-hud font-bold text-lg text-white">
              {editingId ? 'EDIT KNOWLEDGE NOTE' : 'CREATE KNOWLEDGE NOTE'}
            </h3>

            <form onSubmit={handleSaveNote} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-sub text-[var(--text-muted)]">Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Spring Boot Architecture"
                  className="hud-input text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-sub text-[var(--text-muted)]">Category</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="General, Coding, Personal"
                    className="hud-input text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-sub text-[var(--text-muted)]">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="java, spring, setup"
                    className="hud-input text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-sub text-[var(--text-muted)]">Markdown Content *</label>
                <textarea
                  rows="8"
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Enter markdown notes here..."
                  className="hud-input text-xs font-mono"
                ></textarea>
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
                  SAVE NOTE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotesView;
