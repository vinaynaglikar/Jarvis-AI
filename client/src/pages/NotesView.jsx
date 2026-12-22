import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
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
    <div className="space-y-6 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium text-[var(--text-primary)] tracking-[-0.01em]">
            Notes
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)] mt-1">
            Markdown knowledge base referenced by JARVIS
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="btn-primary self-start sm:self-auto"
        >
          <Plus size={16} strokeWidth={1.5} />
          <span>New note</span>
        </button>
      </div>

      {/* Responsive Split Reader sized cleanly for laptop viewports */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:h-[calc(100vh-196px)] md:min-h-[420px]">
        {/* Left List */}
        <section className="surface-card p-4 flex flex-col min-h-[280px] md:h-full overflow-hidden">
          <div className="relative mb-3 shrink-0">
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

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredNotes.length === 0 ? (
              <div className="py-10 text-center text-[13px] text-[var(--text-muted)]">
                No notes found
              </div>
            ) : (
              filteredNotes.map((note) => {
                const noteId = note.id || note._id;
                const isSelected =
                  selectedNote && (selectedNote.id || selectedNote._id) === noteId;

                return (
                  <div
                    key={noteId}
                    onClick={() => setSelectedNote(note)}
                    className={`group p-3 rounded-lg border cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[var(--bg-raised)] border-[var(--accent-border)] text-[var(--text-primary)]'
                        : 'bg-[var(--bg-deep)]/50 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                        {note.title}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteNote(noteId, e)}
                        className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-[var(--negative)] p-1 rounded transition-opacity"
                        title="Delete note"
                      >
                        <Trash2 size={14} strokeWidth={1.5} />
                      </button>
                    </div>

                    <p className="text-[12px] text-[var(--text-muted)] line-clamp-2">
                      {note.content}
                    </p>

                    <div className="mt-2 flex items-center justify-between text-[12px] font-mono-num text-[var(--text-muted)]">
                      <span>{note.category || 'General'}</span>
                      {note.tags && note.tags.length > 0 && (
                        <span>#{note.tags[0]}</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right Markdown Reader */}
        <section className="md:col-span-2 surface-card p-6 flex flex-col min-h-[360px] md:h-full overflow-hidden">
          {selectedNote ? (
            <div className="flex flex-col h-full min-h-0 space-y-4">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)] shrink-0">
                <div className="min-w-0">
                  <h2 className="text-[20px] font-medium text-[var(--text-primary)] truncate">
                    {selectedNote.title}
                  </h2>
                  <div className="flex items-center gap-2 mt-1 text-[12px] font-mono-num text-[var(--text-muted)]">
                    <span>{selectedNote.category || 'General'}</span>
                    {Array.isArray(selectedNote.tags) && selectedNote.tags.length > 0 && (
                      <>
                        <span>·</span>
                        <span>{selectedNote.tags.map((t) => `#${t}`).join(' ')}</span>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenEdit(selectedNote)}
                  className="btn-secondary h-8 px-3 text-[12px] shrink-0"
                >
                  <Edit2 size={14} strokeWidth={1.5} />
                  <span>Edit</span>
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto pr-2">
                <div
                  className="markdown-body"
                  dangerouslySetInnerHTML={renderMarkdown(selectedNote.content)}
                />
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[var(--text-muted)] space-y-2">
              <BookOpen size={24} strokeWidth={1.5} />
              <p className="text-[14px]">Select a note to read</p>
            </div>
          )}
        </section>
      </div>

      {/* Add / Edit Note Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="surface-card w-full max-w-lg p-6 space-y-5 border-[var(--border-strong)]">
            <h2 className="text-[18px] font-medium text-[var(--text-primary)]">
              {editingId ? 'Edit note' : 'New note'}
            </h2>

            <form onSubmit={handleSaveNote} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[13px] text-[var(--text-secondary)]">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Architecture notes"
                  className="field-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[13px] text-[var(--text-secondary)]">
                    Category
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="General"
                    className="field-input text-[13px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] text-[var(--text-secondary)]">
                    Tags
                  </label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="api, setup, notes"
                    className="field-input text-[13px]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] text-[var(--text-secondary)]">
                  Markdown content
                </label>
                <textarea
                  rows="8"
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write markdown notes"
                  className="field-input text-[13px] font-mono-num"
                />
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
                  Save note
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
