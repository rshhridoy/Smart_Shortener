import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import RedirectPage from './pages/RedirectPage';

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const themeTransitionRef = useRef(null);
  const [isDark, setIsDark] = useState(() => {
    const dark = localStorage.getItem('theme') === 'dark';
    document.documentElement.classList.toggle('dark', dark);
    return dark;
  });

  function toggleTheme(event) {
    if (themeTransitionRef.current) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const nextIsDark = !isDark;
    const root = document.documentElement;
    root.style.setProperty('--theme-origin-x', `${bounds.left + bounds.width / 2}px`);
    root.style.setProperty('--theme-origin-y', `${bounds.top + bounds.height / 2}px`);

    const applyTheme = () => {
      root.classList.toggle('dark', nextIsDark);
      localStorage.setItem('theme', nextIsDark ? 'dark' : 'light');
      flushSync(() => setIsDark(nextIsDark));
    };

    if (!document.startViewTransition) {
      applyTheme();
      root.style.removeProperty('--theme-origin-x');
      root.style.removeProperty('--theme-origin-y');
      return;
    }

    const transition = document.startViewTransition(applyTheme);
    themeTransitionRef.current = transition;
    const cleanUp = () => {
      root.style.removeProperty('--theme-origin-x');
      root.style.removeProperty('--theme-origin-y');
      themeTransitionRef.current = null;
    };
    transition.finished.then(cleanUp, cleanUp);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600">
        Loading...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            session ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage isDark={isDark} onToggleTheme={toggleTheme} />
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            session ? (
              <DashboardPage
                session={session}
                isDark={isDark}
                onToggleTheme={toggleTheme}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="/s/:slug" element={<RedirectPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
