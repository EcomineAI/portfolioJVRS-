// /case-study: the Askademic story, rendered from data/caseStudy.js.
import { Link } from 'react-router-dom';
import { caseStudy as cs } from '@data/caseStudy.js';
import { caseStudyProject } from '@data/projects.js';
import { ProjectLinks, TextLink } from '../components/ui.jsx';
import { useTitle } from '../hooks/useTitle.js';

function Points({ title, items }) {
  if (!items?.length) return null;
  return (
    <>
      {title && <h3>{title}</h3>}
      <dl className="points">
        {items.map(i => <div key={i.title}><dt>{i.title}</dt><dd>{i.text}</dd></div>)}
      </dl>
    </>
  );
}

/** Picture that opens full size in a new tab. */
function Figure({ src, alt, caption }) {
  return (
    <figure>
      <a href={src} target="_blank" rel="noopener noreferrer"><img src={src} alt={alt} loading="lazy" /></a>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function Figures({ title, items }) {
  return (
    <>
      <h3>{title}</h3>
      <div className="figures">{items.map(f => <Figure key={f.src} {...f} />)}</div>
    </>
  );
}

function Persona({ persona: p }) {
  return (
    <article className="persona">
      <img src={p.photo} alt={p.photoAlt} loading="lazy" />
      <div>
        <h3>{p.name}</h3>
        <p className="muted">{p.role}, {p.age}, {p.hometown}</p>
        <blockquote>{p.quote}</blockquote>
        <p>{p.bio}</p>
        <Points
          items={[
            { title: 'Problem', text: p.problemStatement },
            { title: 'Goal', text: p.goal },
            { title: 'Frustration', text: p.frustration },
          ]}
        />
      </div>
    </article>
  );
}

function Journey({ journey: j }) {
  return (
    <>
      <h3>{j.label}</h3>
      <p>{j.person}. Goal: {j.goal}.</p>
      <Figure src={j.image} alt={j.imageAlt} caption={j.imageCaption} />
      <Points items={j.steps.map(s => ({ title: `${s.title} (${s.mood.toLowerCase()})`, text: s.opp }))} />
    </>
  );
}

function SectionContent({ section: s }) {
  return (
    <>
      {s.body?.map(t => <p key={t}>{t}</p>)}
      <Points items={[s.problemCard, s.goalCard].filter(Boolean)} />
      {s.interfaceViews && (
        <>
          <Figures title="Faculty" items={s.interfaceViews.faculty} />
          <Figures title="Student" items={s.interfaceViews.student} />
        </>
      )}
      <Points items={s.painPoints} />
      {s.personas?.map(p => <Persona key={p.name} persona={p} />)}
      {s.journeys?.map(j => <Journey key={j.id} journey={j} />)}
      <Points title="Round 1 feedback" items={s.round1} />
      <Points title="Round 2 feedback" items={s.round2} />
      <Points title="Build timeline" items={s.steps?.map(x => ({ title: `${x.date}: ${x.title}`, text: x.text }))} />
      <Points items={s.accessibilityCards} />
      {s.highlights && <ul>{s.highlights.map(h => <li key={h}>{h}</li>)}</ul>}
      {s.impact && <Points items={[{ title: 'Impact', text: s.impact }, { title: 'What I learned', text: s.learned }]} />}
      <Points title="Next steps" items={s.nextSteps} />
    </>
  );
}

export default function CaseStudy() {
  useTitle(`${cs.title} case study`);
  return (
    <article className="page container">
      <p className="links"><TextLink to="/#projects">Back to all work</TextLink></p>
      <h1>{cs.title}</h1>
      <p className="page__subtitle">{cs.tagline}</p>
      <ProjectLinks project={{ title: cs.title, links: cs.links }} />
      <img className="page__cover" src={cs.cover} alt={cs.coverAlt} width="1024" height="574" />

      <dl className="kpis">
        {cs.kpis.map(k => <div key={k.label}><dt>{k.label}</dt><dd>{k.value}</dd></div>)}
      </dl>

      <div className="detail detail--toc">
        <nav aria-label="Case study contents">
          <ol className="toc">
            <li><Link to="#my-part">My part</Link></li>
            {cs.sections.map(s => <li key={s.id}><Link to={`#${s.id}`}>{s.title}</Link></li>)}
          </ol>
        </nav>
        <div className="prose">
          <section id="my-part">
            <h2>My part</h2>
            <dl className="facts">
              {cs.meta.map(m => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}
            </dl>
            <ul>{caseStudyProject.contributions.map(c => <li key={c}>{c}</li>)}</ul>
            <Points title="Built with" items={cs.stack.map(t => ({ title: t.name, text: t.role }))} />
          </section>
          {cs.sections.map(s => (
            <section key={s.id} id={s.id}>
              <h2>{s.title}</h2>
              <SectionContent section={s} />
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
