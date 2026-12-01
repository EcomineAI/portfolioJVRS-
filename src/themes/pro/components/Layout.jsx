import { Suspense, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useColorMode } from '../hooks/useColorMode.js';
import { usePageScroll } from '../hooks/usePageScroll.js';
import Footer from './Footer.jsx';
import Header from './Header.jsx';
import PixelDialog from './PixelDialog.jsx';

export default function Layout() {
  const { mode, toggle } = useColorMode();
  const [pixelHref, setPixelHref] = useState(null); // set while asking to switch to the pixel theme
  usePageScroll();

  // Opening the link in a new tab (Ctrl, Cmd, Shift or middle click) is left alone.
  const askPixel = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setPixelHref(e.currentTarget.href);
  };

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Header mode={mode} onToggleMode={toggle} onPixel={askPixel} />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer onPixel={askPixel} />
      {pixelHref && <PixelDialog href={pixelHref} onClose={() => setPixelHref(null)} />}
    </>
  );
}
