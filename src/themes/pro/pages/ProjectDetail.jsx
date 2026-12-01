import { useParams } from 'react-router-dom';
import { CASE_STUDY_SLUG, projectBySlug, projects } from '@data/projects.js';
import { isTodo, ProjectLinks, projectPath, TextLink } from '../components/ui.jsx';
import { useTitle } from '../hooks/useTitle.js';
import NotFound from './NotFound.jsx';

const STEP_RE = /^\d+\.\s*/;

/** A list; numbered when the items are written as steps ("1. …"). */
function Items({ items }) {
  const List = items.every(i => STEP_RE.test(i)) ? 'ol' : 'ul';
  return <List>{items.map(i => <li key={i}>{i.replace(STEP_RE, '')}</li>)}</List>;
}

function Detail({ project: p }) {
  useTitle(p.title);
  const siblings = projects.filter(x => x.world === p.world && x.slug !== CASE_STUDY_SLUG);
  const next = siblings[(siblings.indexOf(p) + 1) % siblings.length];
  const facts = [
    ['Type', p.type],
    ['Date', p.date],
    ['Status', p.status],
    ['My role', isTodo(p.role) ? null : p.role],
    ['Team', p.team?.join(', ')],
    [p.world === 'code' ? 'Built with' : 'Topics', p.tags?.join(', ')],
  ].filter(([, v]) => v);

  return (
    <article className="page container">
      <p className="links"><TextLink to={p.world === 'code' ? '/#projects' : '/#more'}>Back to all work</TextLink></p>
      <h1>{p.title}</h1>
      <p className="page__subtitle">{p.subtitle}</p>
      <ProjectLinks project={p} />
      {p.cover && <img className="page__cover" src={p.cover} alt={p.coverAlt || `Preview of ${p.title}`} />}
      <div className="detail">
        <dl className="facts">
          {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <div className="prose">
          <p className="prose__lead">{p.summary}</p>
          {p.contributions && (
            <section>
              <h2>What I did</h2>
              <ul>{p.contributions.map(c => <li key={c}>{c}</li>)}</ul>
            </section>
          )}
          {p.highlights?.map(h => (
            <section key={h.title}>
              <h2>{h.title}</h2>
              <Items items={h.items} />
            </section>
          ))}
        </div>
      </div>
      {next !== p && <p className="page__next">Next: <TextLink to={projectPath(next)}>{next.title}</TextLink></p>}
    </article>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  return Object.hasOwn(projectBySlug, slug) ? <Detail project={projectBySlug[slug]} /> : <NotFound title="Project not found" />;
}
