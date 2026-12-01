import { journey } from '@data/journey.js';
import { profile } from '@data/profile.js';
import { Section } from '../components/ui.jsx';

const newestFirst = kind => journey.filter(j => j.kind === kind).reverse();

const education = newestFirst('education').map(j => ({
  when: `${j.when} – present`,
  title: profile.program,
  text: `${profile.school}, ${profile.location}. Currently ${profile.year}.`,
}));

function Entries({ title, items }) {
  return (
    <>
      <h3 className="subhead">{title}</h3>
      <ul className="entries">
        {items.map(j => (
          <li key={j.title} className="entry">
            <p className="entry__when">{j.when}</p>
            <div>
              <h4>{j.title}</h4>
              <p>{j.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Experience() {
  return (
    <Section id="about" title="Experience and education">
      <Entries title="Experience" items={newestFirst('work')} />
      <Entries title="Education" items={education} />
      <Entries title="Competitions" items={newestFirst('award')} />
    </Section>
  );
}
