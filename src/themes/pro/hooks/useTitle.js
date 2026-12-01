import { useEffect } from 'react';
import { profile } from '@data/profile.js';

/** Sets the tab title. Without a title, shows the site name. */
export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${profile.name.full}` : `${profile.name.full} · AI & Web Developer`;
  }, [title]);
}
