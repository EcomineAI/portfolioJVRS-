import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

// index.html sets data-skin before this runs. Only the chosen theme is downloaded.
// Switching is a link to ?theme=pro|pixel (a full load), because each theme has its own global CSS.
const loadTheme = document.documentElement.dataset.skin === 'pixel'
  ? () => import('./themes/pixel/index.jsx')
  : () => import('./themes/pro/index.jsx');

loadTheme().then(({ default: App }) => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
});
