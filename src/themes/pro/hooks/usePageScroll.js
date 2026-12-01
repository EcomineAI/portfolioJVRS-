import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const USER_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
const MAX_WAIT_MS = 10000; // a lazily loaded page may not be in the DOM yet

/**
 * On navigation: go to the #hash target if there is one, else to the top, and move focus for screen readers.
 * Smooth scrolling (set in CSS) is only used within a page; a new page jumps straight to its target.
 */
export function usePageScroll() {
  const { pathname, hash, key } = useLocation();
  const lastPath = useRef(null);

  useEffect(() => {
    const initial = key === 'default';
    const behavior = lastPath.current === pathname ? 'auto' : 'instant';
    if (!hash) {
      lastPath.current = pathname;
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (!initial) document.getElementById('main')?.focus({ preventScroll: true });
      return undefined;
    }
    let frame;
    const giveUpAt = performance.now() + MAX_WAIT_MS;
    let stopped = false; // the visitor moved on, or scrolled by themselves
    const stop = () => { stopped = true; };
    const id = decodeURIComponent(hash.slice(1));
    const find = () => {
      const el = document.getElementById(id);
      if (el) {
        lastPath.current = pathname;
        el.scrollIntoView({ block: 'start', behavior });
        // The web font changes line breaks above the target, so line it up again once it is in.
        // Fonts only start loading once the text is laid out, so ask a moment later.
        if (behavior === 'instant') {
          frame = requestAnimationFrame(() => requestAnimationFrame(() => {
            document.fonts?.ready.then(() => { if (!stopped) el.scrollIntoView({ block: 'start', behavior: 'instant' }); });
          }));
        }
        if (!initial) {
          el.setAttribute('tabindex', '-1');
          el.focus({ preventScroll: true });
        }
      } else if (!stopped && performance.now() < giveUpAt) frame = requestAnimationFrame(find);
    };
    find();
    USER_EVENTS.forEach(t => window.addEventListener(t, stop, { passive: true, once: true }));
    return () => {
      stop();
      cancelAnimationFrame(frame);
      USER_EVENTS.forEach(t => window.removeEventListener(t, stop));
    };
  }, [pathname, hash, key]);
}
