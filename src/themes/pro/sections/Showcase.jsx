// The opening screen: who I am, then one screen per project, inside a wireframe world.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { profile } from '@data/profile.js';
import { projectsInWorld } from '@data/projects.js';
import { ArrowIcon } from '../components/Icons.jsx';
import { isTodo, projectPath, TextLink } from '../components/ui.jsx';

const projects = projectsInWorld('code');
const SLIDES = [{ id: 'intro', label: 'Intro' }, ...projects.map(p => ({ id: p.slug, label: p.title, project: p }))];
const SWIPE_PX = 50;

function Intro() {
  return (
    <>
      <div className="slide__me">
        <img src="/pfp-cutout.webp" alt={`Portrait of ${profile.name.full}`} width="411" height="411" />
        <p className="slide__title" aria-hidden="true">{profile.name.first}<br />{profile.name.last}</p>
      </div>
      <p className="slide__lead">{profile.lead}</p>
      <p className="slide__text">
        {profile.role} and {profile.year} {profile.program} student at {profile.school}, {profile.location}.{' '}
        <strong>{profile.status}.</strong>
      </p>
      <div className="slide__actions">
        <a className="btn" href={profile.resume} download>Download résumé</a>
        <a className="btn btn--plain" href={`mailto:${profile.email}`}>Email me</a>
      </div>
    </>
  );
}

function Project({ project: p }) {
  const role = isTodo(p.role) || !p.team ? null : p.role;
  return (
    <>
      <h2 className="slide__title">{p.title}</h2>
      <p className="slide__lead">{p.subtitle}</p>
      <p className="slide__text">{role ? `${role}. Team of ${p.team.length}.` : 'Solo project.'}</p>
      <p className="slide__text">{p.tags.join(', ')}</p>
      <div className="slide__actions">
        <Link className="btn" to={projectPath(p)}>{projectPath(p) === '/case-study' ? 'Read the case study' : 'View project'}</Link>
        <span className="links">
          {p.links?.live && <TextLink href={p.links.live}>Live app</TextLink>}
          {p.links?.source && <TextLink href={p.links.source}>Source code</TextLink>}
        </span>
      </div>
    </>
  );
}

export default function Showcase() {
  const [index, setIndex] = useState(0);
  const canvas = useRef(null);
  const scene = useRef(null);
  const indexRef = useRef(0);
  const swipe = useRef(null);
  const tabs = useRef(null);

  useEffect(() => {
    let gone = false;
    import('../scene/renderer.js').then(({ createScene }) => {
      if (gone || !canvas.current) return;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      scene.current = createScene(canvas.current, SLIDES.map(s => s.id), { reducedMotion });
      scene.current?.go(indexRef.current);
    }).catch(() => { /* decorative: the text works without it */ });
    // The wireframes come apart while the page changes to the pixel theme.
    const onLeave = () => scene.current?.dissolve();
    window.addEventListener('theme:leave', onLeave);
    return () => {
      gone = true;
      window.removeEventListener('theme:leave', onLeave);
      scene.current?.destroy();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    indexRef.current = index;
    scene.current?.go(index);
    // Keep the current name in view in the scrollable list, without moving the page.
    const list = tabs.current;
    const item = list?.children[index];
    if (item) list.scrollTo({ left: item.offsetLeft - (list.clientWidth - item.clientWidth) / 2, behavior: 'auto' });
  }, [index]);

  const go = i => setIndex(Math.min(SLIDES.length - 1, Math.max(0, i)));

  const onKeyDown = e => {
    if (e.key === 'ArrowRight') go(index + 1);
    else if (e.key === 'ArrowLeft') go(index - 1);
    else return;
    e.preventDefault();
  };
  const onPointerDown = e => { swipe.current = e.pointerType === 'touch' ? { x: e.clientX, y: e.clientY } : null; };
  const onPointerUp = e => {
    const from = swipe.current;
    swipe.current = null;
    if (!from) return;
    const dx = e.clientX - from.x;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(e.clientY - from.y) * 1.5) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <section
      className="showcase"
      aria-roledescription="carousel"
      aria-label="Introduction and projects"
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { swipe.current = null; }}
    >
      <h1 className="sr-only">{profile.name.full}</h1>
      <canvas ref={canvas} className="showcase__scene" aria-hidden="true" />

      <div className="showcase__inner container">
        <div className="showcase__slides" aria-live="polite">
          {SLIDES.map((s, i) => (
            <div key={s.id} className="slide" role="group" aria-roledescription="slide" aria-label={`${s.label}, ${i + 1} of ${SLIDES.length}`} hidden={i !== index}>
              {s.project ? <Project project={s.project} /> : <Intro />}
            </div>
          ))}
        </div>

        <div className="showcase__nav">
          <button type="button" className="round-btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous slide"><ArrowIcon left /></button>
          <ul className="showcase__list" ref={tabs}>
            {SLIDES.map((s, i) => (
              <li key={s.id}>
                <button type="button" aria-current={i === index ? 'true' : undefined} onClick={() => go(i)}>{s.label}</button>
              </li>
            ))}
          </ul>
          <button type="button" className="round-btn" onClick={() => go(index + 1)} disabled={index === SLIDES.length - 1} aria-label="Next slide"><ArrowIcon /></button>
        </div>
      </div>
    </section>
  );
}
