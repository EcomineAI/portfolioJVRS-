import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { profile } from '@data/profile.js';
import { MenuIcon, MoonIcon, PixelIcon, SunIcon } from './Icons.jsx';

const NAV = [
  { to: '/#projects', label: 'Projects' },
  { to: '/case-study', label: 'Case study' },
  { to: '/#about', label: 'About' },
  { to: '/#contact', label: 'Contact' },
];

export default function Header({ mode, onToggleMode, onPixel }) {
  const [open, setOpen] = useState(false);
  const menuBtn = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = e => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      menuBtn.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);
  const other = mode === 'dark' ? 'light' : 'dark';

  return (
    <header className="header">
      <div className="header__inner container">
        <Link to="/" className="header__name" onClick={close}>{profile.name.display}</Link>

        <div id="site-menu" className={`header__menu${open ? ' is-open' : ''}`}>
          <nav aria-label="Main">
            <ul>
              {NAV.map(item => (
                <li key={item.to}>
                  <Link to={item.to} aria-current={pathname === item.to ? 'page' : undefined} onClick={close}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="header__tools">
            <button type="button" className="icon-btn" onClick={onToggleMode} aria-label={`Switch to ${other} mode`} title={`Switch to ${other} mode`}>
              {mode === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            <a className="icon-btn" href={`${pathname}?theme=pixel`} onClick={onPixel} aria-label="Switch to the pixel-art version of this site" title="Pixel-art version">
              <PixelIcon />
            </a>
          </div>
        </div>

        <a className="btn btn--small" href={profile.resume} download>Résumé</a>
        <button
          ref={menuBtn}
          type="button"
          className="icon-btn header__toggle"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(o => !o)}
        >
          <MenuIcon open={open} />
        </button>
      </div>
    </header>
  );
}
