import { useState } from 'react';
import { certifications } from '@data/certifications.js';
import { MONTHS } from '@lib/stats.js';
import { Section, TextLink } from '../components/ui.jsx';

const INITIAL_GROUPS = 3;

// "Cisco Networking Academy · JS Institute" and "… · Python Institute" belong together.
const groups = Object.entries(certifications.reduce((acc, c) => {
  const issuer = (c.issuer || 'Other').split(' · ')[0];
  (acc[issuer] ||= []).push(c);
  return acc;
}, {}));

const formatMonth = ym => {
  const [y, m] = ym.split('-');
  return `${MONTHS[m - 1]} ${y}`;
};

// Some urls only open the issuer's site, so only real verification pages are offered.
const verifyUrl = c => (c.url?.includes('/verify/') ? c.url : null);

export default function Certificates() {
  const [all, setAll] = useState(false);
  const shown = all ? groups : groups.slice(0, INITIAL_GROUPS);

  return (
    <Section id="certificates" title="Certificates">
      <div id="cert-groups">
        {shown.map(([issuer, items]) => (
          <div key={issuer}>
            <h3 className="subhead">{issuer}</h3>
            <ul className="certs">
              {items.map(c => {
                const name = c.title || 'Certificate';
                const of = <span className="sr-only"> {name}</span>;
                return (
                  <li key={c.image}>
                    <span className="certs__title">{name}</span>
                    <span className="certs__date">{c.date && formatMonth(c.date)}</span>
                    <span className="links">
                      <TextLink href={c.image}>View{of}</TextLink>
                      {verifyUrl(c) && <TextLink href={verifyUrl(c)}>Verify{of}</TextLink>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      {groups.length > INITIAL_GROUPS && (
        <button type="button" className="btn btn--plain" aria-expanded={all} aria-controls="cert-groups" onClick={() => setAll(a => !a)}>
          {all ? 'Show fewer certificates' : `Show all ${certifications.length} certificates`}
        </button>
      )}
    </Section>
  );
}
