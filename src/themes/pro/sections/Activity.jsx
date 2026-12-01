import activity from '@data/contributions.json';
import { buildGrid, formatDay } from '@lib/stats.js';
import { Section, TextLink } from '../components/ui.jsx';

const CELL = 10;
const STEP = 13;
const TOP = 18;

const { weeks, months } = buildGrid(activity.days);
const { stats, sources } = activity;

export default function Activity() {
  return (
    <Section id="activity" title="GitHub activity">
      <p>
        {stats.last365} contributions in the 365 days to {formatDay(activity.generatedAt.slice(0, 10))}, with
        a longest streak of {stats.longestStreak} days. <TextLink href={sources.github.url}>See my GitHub profile</TextLink>
      </p>
      <svg className="activity" viewBox={`0 0 ${weeks.length * STEP} ${TOP + 7 * STEP}`} aria-hidden="true">
        {months.map(m => <text key={m.week} x={m.week * STEP} y="10">{m.label}</text>)}
        {weeks.flat().map(c => c && (
          <rect key={c.date} data-level={c.level} x={c.week * STEP} y={TOP + c.dow * STEP} width={CELL} height={CELL} rx="2" />
        ))}
      </svg>
    </Section>
  );
}
