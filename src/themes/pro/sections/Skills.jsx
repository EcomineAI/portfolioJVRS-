import { skillGroups } from '@data/skills.js';
import { Section } from '../components/ui.jsx';

// Skills used in the most projects come first.
const ranked = skills => [...skills].sort((a, b) => b.projects.length - a.projects.length);

export default function Skills() {
  return (
    <Section id="skills" title="Skills" intro="Each group starts with what I have used in the most projects.">
      <dl className="skills">
        {skillGroups.map(g => (
          <div key={g.id}>
            <dt>{g.title}</dt>
            <dd>{ranked(g.skills).map(s => s.name).join(', ')}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
