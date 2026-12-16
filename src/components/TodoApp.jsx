import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'mini-calc-todos';

function readTasks() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (task) =>
        task &&
        (typeof task.id === 'string' || typeof task.id === 'number') &&
        typeof task.text === 'string' &&
        typeof task.completed === 'boolean',
    );
  } catch (error) {
    console.error('Could not read saved tasks:', error);
    return [];
  }
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function TodoApp() {
  const [tasks, setTasks] = useState(readTasks);
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      setStorageError('');
    } catch (error) {
      console.error('Could not save tasks:', error);
      setStorageError('Your tasks could not be saved in this browser. Check available storage settings.');
    }
  }, [tasks]);

  const addTask = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setTasks((current) => [...current, { id: createId(), text: trimmed, completed: false }]);
    setText('');
  };

  const toggleTask = (id) => {
    setTasks((current) => current.map((task) => (
      task.id === id ? { ...task, completed: !task.completed } : task
    )));
  };

  const removeTask = (id) => setTasks((current) => current.filter((task) => task.id !== id));
  const clearCompleted = () => setTasks((current) => current.filter((task) => !task.completed));

  const filteredTasks = useMemo(() => {
    if (filter === 'active') return tasks.filter((task) => !task.completed);
    if (filter === 'completed') return tasks.filter((task) => task.completed);
    return tasks;
  }, [tasks, filter]);

  const remaining = tasks.filter((task) => !task.completed).length;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4 text-slate-100 sm:p-6">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(96,165,250,0.18),transparent_25%),radial-gradient(circle_at_bottom_right,_rgba(168,85,247,0.18),transparent_20%)]" />
      <section className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 shadow-2xl shadow-slate-950/40 backdrop-blur-2xl">
        <header className="bg-gradient-to-br from-slate-900/90 via-slate-950/80 to-slate-900/95 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-sky-300/80">Glass Todo</p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-50">Your modern todo</h1>
            </div>
            <div className="rounded-3xl bg-slate-900/70 px-5 py-4 ring-1 ring-white/10">
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Remaining</p>
              <p className="mt-2 text-3xl font-semibold text-sky-200">{remaining}</p>
            </div>
          </div>
          <p className="mt-4 max-w-2xl leading-7 text-slate-400">
            Manage your tasks with quick filters and a simple interface.
          </p>
        </header>

        <div className="p-5 sm:p-6">
          <form
            className="flex flex-col gap-3 sm:flex-row"
            onSubmit={(event) => { event.preventDefault(); addTask(); }}
          >
            <label className="flex-1 rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 shadow-inner focus-within:ring-2 focus-within:ring-sky-400/40">
              <span className="sr-only">Add new task</span>
              <input
                className="w-full bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
                type="text"
                value={text}
                maxLength={200}
                placeholder="Create a new task"
                onChange={(event) => setText(event.target.value)}
              />
            </label>
            <button type="submit" className="rounded-3xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto">
              Add task
            </button>
          </form>

          {storageError && <p role="alert" className="mt-3 text-sm text-amber-300">{storageError}</p>}

          <div className="mt-6 rounded-[2rem] border border-white/10 bg-slate-950/80 p-4 shadow-lg shadow-slate-950/30">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2" aria-label="Filter tasks">
                {['all', 'active', 'completed'].map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={filter === option}
                    onClick={() => setFilter(option)}
                    className={`rounded-full px-4 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${filter === option ? 'bg-sky-500 text-slate-950' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
                  >
                    {option === 'all' ? 'All' : option === 'active' ? 'Active' : 'Completed'}
                  </button>
                ))}
              </div>
              <button type="button" onClick={clearCompleted} disabled={!tasks.some((task) => task.completed)} className="rounded-full bg-white/5 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40">
                Clear completed
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {filteredTasks.length === 0 ? (
                <p className="rounded-3xl border border-dashed border-white/10 bg-white/5 px-5 py-8 text-center text-slate-500">
                  {tasks.length === 0 ? 'Start by adding a new task.' : 'No tasks match the selected filter.'}
                </p>
              ) : filteredTasks.map((task) => (
                <div key={task.id} className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-slate-900/70 px-4 py-4 shadow-inner sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label={task.completed ? `Mark ${task.text} as incomplete` : `Mark ${task.text} as complete`}
                    aria-pressed={task.completed}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${task.completed ? 'border-sky-400 bg-sky-500/20 text-sky-300' : 'border-white/10 bg-white/5 text-slate-200 hover:border-sky-400'}`}
                  >
                    {task.completed ? '✓' : ''}
                  </button>
                  <p className={`min-w-0 flex-1 break-words text-left text-sm ${task.completed ? 'text-slate-500 line-through' : 'text-slate-100'}`}>
                    {task.text}
                  </p>
                  <button type="button" onClick={() => removeTask(task.id)} aria-label={`Delete ${task.text}`} className="rounded-2xl px-3 py-2 text-left text-sm text-rose-300 transition hover:bg-rose-300/10 hover:text-rose-200 sm:text-center">
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
