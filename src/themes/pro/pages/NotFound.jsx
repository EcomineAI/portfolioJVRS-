import { TextLink } from '../components/ui.jsx';
import { useTitle } from '../hooks/useTitle.js';

export default function NotFound({ title = 'Page not found' }) {
  useTitle(title);
  return (
    <div className="page container">
      <h1>{title}</h1>
      <p className="page__subtitle">The address may have changed, or the link may be wrong.</p>
      <p className="links"><TextLink to="/">Go to the home page</TextLink><TextLink to="/#projects">See all projects</TextLink></p>
    </div>
  );
}
