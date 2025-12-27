import { ReactNode, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sun, Moon } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldUseDark = storedTheme ? storedTheme === 'dark' : prefersDark;
    document.documentElement.classList.toggle('dark', shouldUseDark);
    setIsDark(shouldUseDark);
  }, []);

  const handleToggleTheme = () => {
    const next = !isDark;
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
    setIsDark(next);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-6 py-6 flex items-center justify-between gap-6">
          <Link to="/" className="inline-flex items-center hover:opacity-80 transition-opacity">
            <span className="text-base tracking-[0.3em] text-slate-900 font-normal">LOCKR</span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden sm:block text-sm uppercase tracking-widest text-slate-500">
              ONE-TIME SECRETS
            </span>
            <button
              type="button"
              onClick={handleToggleTheme}
              className="text-slate-600 border border-slate-300 p-2 hover:text-slate-900 hover:border-slate-400 transition-colors"
              aria-pressed={isDark}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-10 flex-1 w-full">
        {children}
      </main>
      <footer className="border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-6 py-6 text-center text-xs text-slate-500">
          © 2025 LockR • Built by{' '}
          <a
            href="https://ramsundar.org"
            className="underline decoration-slate-300 underline-offset-4 hover:text-slate-700"
            target="_blank"
            rel="noreferrer"
          >
            Ram
          </a>
          .
        </div>
      </footer>
    </div>
  );
}
