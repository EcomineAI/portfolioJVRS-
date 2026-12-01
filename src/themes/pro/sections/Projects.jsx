import { Link } from 'react-router-dom';
import { caseStudy } from '@data/caseStudy.js';
import { caseStudyProject, CASE_STUDY_SLUG, projectsInWorld } from '@data/projects.js';
import { isTodo, ProjectLinks, projectPath, TextLink } from '../components/ui.jsx';

const SECONDARY_COUNT = 2;
const others = projectsInWorld('code').filter(p => p.slug !== CASE_STUDY_SLUG);
const result = caseStudy.kpis.slice(0, 2).map(k => `${k.value} ${k.label.toLowerCase()}`).join(', ');

const teamLine = p => [p.team && `Team of ${p.team.length}`, p.date].filter(Boolean).join(', ');
// Long solo roles are told in full on the detail page.
const metaLine = p => (p.team
  ? [!isTodo(p.role) && p.role, teamLine(p)].filter(Boolean).join('. ')
  : `Solo project, ${p.date}`);

function Lead({ project: p }) {
  return (
    <article className="lead-project">
      <Link to="/case-study" className="shot" tabIndex={-1} aria-hidden="true">
        <img src={p.cover} alt="" width="1024" height="574" />
      </Link>
      <div className="lead-project__text">
        <h3><Link to="/case-study">{p.title}</Link></h3>
        <p className="project__subtitle">{p.subtitle}</p>
        <p>{p.summary}</p>
        <dl className="facts">
          {!isTodo(p.role) && <div><dt>My role</dt><dd>{p.role}</dd></div>}
          <div><dt>Team</dt><dd>{teamLine(p)}</dd></div>
          <div><dt>Result</dt><dd>{result}</dd></div>
          <div><dt>Built with</dt><dd>{p.tags.join(', ')}</dd></div>
        </dl>
        <ProjectLinks project={p}><TextLink to="/case-study">Read the case study</TextLink></ProjectLinks>
      </div>
    </article>
  );
}

function Secondary({ project: p }) {
  return (
    <article className="project">
      <Link to={projectPath(p)} className="shot" tabIndex={-1} aria-hidden="true">
        <img src={p.cover} alt="" width="1024" height="574" loading="lazy" />
      </Link>
      <h3><Link to={projectPath(p)}>{p.title}</Link></h3>
      <p className="project__subtitle">{p.subtitle}</p>
      <p className="project__meta">{metaLine(p)}</p>
      <p className="project__meta">{p.tags.join(', ')}</p>
      <ProjectLinks project={p}>
        <TextLink to={projectPath(p)}>Details<span className="sr-only"> of {p.title}</span></TextLink>
      </ProjectLinks>
    </article>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="projects container" aria-labelledby="projects-title">
      <h2 id="projects-title">Projects</h2>
      <Lead project={caseStudyProject} />
      <div className="project-pair">
        {others.slice(0, SECONDARY_COUNT).map(p => <Secondary key={p.slug} project={p} />)}
      </div>
      <ul className="rows">
        {others.slice(SECONDARY_COUNT).map(p => (
          <li key={p.slug} className="row">
            <h3><Link to={projectPath(p)}>{p.title}</Link></h3>
            <p>{p.subtitle}</p>
            <p className="row__meta">{p.tags.join(', ')}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
