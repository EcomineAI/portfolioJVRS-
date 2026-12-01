import { projectsInWorld } from '@data/projects.js';
import { projectPath, Section, TextLink } from '../components/ui.jsx';

const LISTS = [
  { title: 'Creative work', items: projectsInWorld('create') },
  { title: 'Studies and self-study', items: projectsInWorld('learn') },
];

export default function MoreWork() {
  return (
    <Section id="more" title="More work">
      <div className="two-col">
        {LISTS.map(l => (
          <div key={l.title}>
            <h3 className="subhead">{l.title}</h3>
            <ul className="plain-list">
              {l.items.map(p => (
                <li key={p.slug}>
                  <TextLink to={projectPath(p)}>{p.title}</TextLink>
                  <span className="muted">{p.subtitle}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
