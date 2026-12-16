import { useEffect, useMemo, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';

const STORAGE_KEY = 'notes';

function readNotes() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (note) =>
        note &&
        (typeof note.id === 'string' || typeof note.id === 'number') &&
        typeof note.title === 'string' &&
        typeof note.content === 'string',
    );
  } catch (error) {
    console.error('Could not read saved notes:', error);
    return [];
  }
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function NotesTaker() {
  const [notes, setNotes] = useState(readNotes);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
      setStorageError('');
    } catch (error) {
      console.error('Could not save notes:', error);
      setStorageError('Your notes could not be saved in this browser. Check available storage settings.');
    }
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const search = searchTerm.trim().toLocaleLowerCase();
    if (!search) return notes;
    return notes.filter((note) =>
      note.title.toLocaleLowerCase().includes(search) ||
      note.content.toLocaleLowerCase().includes(search),
    );
  }, [notes, searchTerm]);

  const resetEditor = () => {
    setTitle('');
    setContent('');
    setSelectedId(null);
  };

  const saveNote = () => {
    const cleanTitle = title.trim() || 'Untitled';
    if (!title.trim() && !content.trim()) return;

    if (selectedId !== null) {
      setNotes((current) => current.map((note) => (
        note.id === selectedId
          ? { ...note, title: cleanTitle, content, updatedAt: new Date().toISOString() }
          : note
      )));
      return;
    }

    const newNote = {
      id: createId(),
      title: cleanTitle,
      content,
      date: new Date().toLocaleDateString(),
      updatedAt: new Date().toISOString(),
    };
    setNotes((current) => [newNote, ...current]);
    setSelectedId(newNote.id);
  };

  const deleteNote = (id) => {
    setNotes((current) => current.filter((note) => note.id !== id));
    if (selectedId === id) resetEditor();
  };

  const selectNote = (note) => {
    setSelectedId(note.id);
    setTitle(note.title);
    setContent(note.content);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4 sm:p-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <h1 className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-4xl font-bold text-transparent">Notes Taker</h1>
          <p className="mt-2 text-sm text-gray-400">Your notes are stored locally in this browser.</p>
        </header>

        {storageError && <p role="alert" className="mb-4 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">{storageError}</p>}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <aside className="rounded-2xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-xl">
            <label className="mb-4 block">
              <span className="sr-only">Search notes</span>
              <input
                type="search"
                placeholder="Search notes..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white placeholder-gray-400 transition focus:border-blue-400 focus:outline-none"
              />
            </label>

            <div className="max-h-[32rem] space-y-2 overflow-y-auto">
              {filteredNotes.length === 0 ? (
                <p className="py-8 text-center text-gray-400">{notes.length ? 'No notes match your search.' : 'No notes yet. Create your first note.'}</p>
              ) : filteredNotes.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => selectNote(note)}
                  aria-pressed={selectedId === note.id}
                  className={`block w-full rounded-lg border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${selectedId === note.id ? 'border-blue-400/50 bg-blue-500/30' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}
                >
                  <span className="block truncate font-semibold text-white">{note.title}</span>
                  <span className="mt-1 block truncate text-sm text-gray-400">{note.content || 'No content'}</span>
                  <span className="mt-2 block text-xs text-gray-500">{note.date || 'Saved note'}</span>
                </button>
              ))}
            </div>
            <p className="mt-4 text-sm text-gray-300">Total notes: <strong className="text-blue-300">{notes.length}</strong></p>
          </aside>

          <section className="rounded-2xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-xl sm:p-8 lg:col-span-2" aria-label="Note editor">
            <div className="space-y-4">
              <label className="block">
                <span className="sr-only">Note title</span>
                <input
                  type="text"
                  maxLength={120}
                  placeholder="Note title..."
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="w-full rounded-lg border border-white/20 bg-white/10 px-5 py-3 text-xl font-semibold text-white placeholder-gray-400 transition focus:border-blue-400 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="sr-only">Note content</span>
                <textarea
                  placeholder="Start typing your note..."
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  className="h-64 w-full resize-y rounded-lg border border-white/20 bg-white/10 px-5 py-4 text-white placeholder-gray-400 transition focus:border-blue-400 focus:outline-none"
                />
              </label>

              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={saveNote} disabled={!title.trim() && !content.trim()} className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-3 font-semibold text-white transition hover:from-blue-600 hover:to-blue-700 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  <Save size={20} /> {selectedId !== null ? 'Update' : 'Save'} Note
                </button>
                {selectedId !== null && (
                  <button type="button" onClick={() => deleteNote(selectedId)} className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-red-500 to-red-600 px-5 py-3 font-semibold text-white transition hover:from-red-600 hover:to-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                    <Trash2 size={20} /> Delete
                  </button>
                )}
                <button type="button" onClick={resetEditor} className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-5 py-3 font-semibold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  <Plus size={20} /> New note
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
