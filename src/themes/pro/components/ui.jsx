// Small shared pieces of the pro theme. Styles live in styles/.
import { Link } from 'react-router-dom';
import { CASE_STUDY_SLUG } from '@data/projects.js';

export const isTodo = s => !s || /^TODO/i.test(s);
export const projectPath = p => (p.slug === CASE_STUDY_SLUG ? '/case-study' : `/projects/${p.slug}`);

/** Text link. `to` stays in the app; web addresses and images open in a new tab. */
export function TextLink({ to, href, children, className = 'link', ...rest }) {
  if (to) return <Link to={to} className={className} {...rest}>{children}</Link>;
  const newTab = /^https?:/.test(href) || /\.(webp|png|jpe?g)$/.test(href);
  return (
    <a href={href} className={className} {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
      {children}
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

/** A home section: heading in the left column, content in the right. */
export function Section({ id, title, intro, children }) {
  return (
    <section id={id} className="section container" aria-labelledby={`${id}-title`}>
      <div className="section__head">
        <h2 id={`${id}-title`}>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      <div className="section__body">{children}</div>
    </section>
  );
}

/** Live / source links of a project; `children` come first. */
export function ProjectLinks({ project: p, children }) {
  if (!children && !p.links?.live && !p.links?.source) return null;
  const of = <span className="sr-only"> of {p.title}</span>;
  return (
    <p className="links">
      {children}
      {p.links?.live && <TextLink href={p.links.live}>Live app{of}</TextLink>}
      {p.links?.source && <TextLink href={p.links.source}>Source code{of}</TextLink>}
    </p>
  );
}
