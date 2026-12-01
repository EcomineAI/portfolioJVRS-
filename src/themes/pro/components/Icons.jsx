const line = {
  viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
};

export const SunIcon = () => (
  <svg {...line}><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
export const MoonIcon = () => (
  <svg {...line}><path d="M20.5 13.5A8.5 8.5 0 1 1 10.5 3.5a6.8 6.8 0 0 0 10 10z" /></svg>
);
export const MenuIcon = ({ open }) => (
  <svg {...line}>{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}</svg>
);
/** A pixel-art smiley, for the link to the pixel theme. */
export const PixelIcon = () => (
  <svg viewBox="0 0 12 12" width="20" height="20" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
    <path d="M3 0h6v1H3zM3 11h6v1H3zM0 3h1v6H0zM11 3h1v6h-1zM1 2h1v1H1zM2 1h1v1H2zM9 1h1v1H9zM10 2h1v1h-1zM1 9h1v1H1zM2 10h1v1H2zM9 10h1v1H9zM10 9h1v1h-1zM4 4h1v2H4zM7 4h1v2H7zM3 7h1v1H3zM8 7h1v1H8zM4 8h4v1H4z" />
  </svg>
);
export const ArrowIcon = ({ left }) => (
  <svg {...line}><path d={left ? 'M20 12H4M9 7l-5 5 5 5' : 'M4 12h16M15 7l5 5-5 5'} /></svg>
);
