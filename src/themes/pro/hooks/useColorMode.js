import { useCallback, useEffect, useState } from 'react';

/** Light/dark on <html data-theme>. index.html sets the first value; the 'theme' key is shared with the pixel theme. */
export function useColorMode() {
  const [mode, setMode] = useState(() => document.documentElement.dataset.theme || 'light');

  useEffect(() => { document.documentElement.dataset.theme = mode; }, [mode]);

  const toggle = useCallback(() => {
    const next = mode === 'dark' ? 'light' : 'dark';
    setMode(next);
    try { localStorage.setItem('theme', next); } catch { /* storage blocked */ }
  }, [mode]);

  return { mode, toggle };
}
