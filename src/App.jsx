import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import RedirectPage from './pages/RedirectPage';

export default function App() {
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

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<DashboardPage isDark={isDark} onToggleTheme={toggleTheme} />}
        />
        <Route path="/s/:slug" element={<RedirectPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
