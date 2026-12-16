import { useEffect } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import Calc from './components/Calc';
import TodoApp from './components/TodoApp';
import NotesTaker from './components/NotesTaker';
import Weather from './components/Weather';

const apps = [
  { id: 'calc', name: 'Calculator', path: '/calc', description: 'A simple calculator for everyday arithmetic.' },
  { id: 'todos', name: 'Todo App', path: '/todos', description: 'Create tasks, track progress, and clear completed work.' },
  { id: 'notes', name: 'Notes Taker', path: '/notes', description: 'Write, search, edit, and save notes in your browser.' },
  { id: 'weather', name: 'Weather Tracker', path: '/weather', description: 'Look up current weather conditions for a location.' },
];

function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl rounded-3xl border border-white/10 bg-slate-900/40 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl sm:p-8">
        <header className="mb-8 space-y-3 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Beginner Project Hub</p>
          <h1 className="text-4xl font-semibold text-white">Explore the demo apps</h1>
          <p className="mx-auto max-w-2xl text-slate-400">
            A collection of small projects built while learning web development.
          </p>
        </header>

        <div className="grid gap-5 sm:grid-cols-2">
          {apps.map(({ id, name, path, description }, index) => (
            <Link
              key={id}
              to={path}
              data-aos="fade-up"
              data-aos-delay={index * 100}
              className="group rounded-3xl border border-white/15 bg-white/5 p-5 transition duration-300 hover:bg-white/10 hover:shadow-[0_20px_80px_rgba(15,23,42,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:p-6"
            >
              <h2 className="mb-2 text-2xl font-semibold text-white">{name}</h2>
              <p className="text-slate-400">{description}</p>
              <span className="mt-5 inline-flex rounded-full bg-slate-800/70 px-4 py-2 text-sm text-slate-300 transition group-hover:bg-slate-700/80">
                Open app <span aria-hidden="true" className="ml-2">→</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-center text-slate-100">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">404 error</p>
      <h1 className="mt-3 text-4xl font-bold">Page not found</h1>
      <p className="mt-3 text-slate-400">The page you requested does not exist.</p>
      <Link className="mt-6 rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white" to="/">
        Back to home
      </Link>
    </main>
  );
}

export default function App() {
  useEffect(() => {
    AOS.init({ once: true, duration: 700, easing: 'ease-out-cubic' });
  }, []);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/calc" element={<Calc />} />
      <Route path="/todos" element={<TodoApp />} />
      <Route path="/notes" element={<NotesTaker />} />
      <Route path="/weather" element={<Weather />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
