import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { useColorMode } from '../hooks/useColorMode.js';
import { usePageScroll } from '../hooks/usePageScroll.js';
import Footer from './Footer.jsx';
import Header from './Header.jsx';

export default function Layout() {
  const { mode, toggle } = useColorMode();
  usePageScroll();

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Header mode={mode} onToggleMode={toggle} />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
