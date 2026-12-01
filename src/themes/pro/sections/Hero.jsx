import { profile } from '@data/profile.js';
import { TextLink } from '../components/ui.jsx';

export default function Hero() {
  return (
    <section className="hero container" aria-labelledby="hero-title">
      <div className="hero__main">
        <h1 id="hero-title">{profile.name.display}</h1>
        <p className="hero__lead">{profile.lead}</p>
        <p className="hero__facts">
          {profile.role} and {profile.year} {profile.program} student at {profile.school}, {profile.location}.{' '}
          <strong>{profile.status}.</strong>
        </p>
        <div className="hero__actions">
          <a className="btn" href={profile.resume} download>Download résumé</a>
          <a className="btn btn--plain" href={`mailto:${profile.email}`}>Email me</a>
          <span className="links">
            <TextLink href={profile.links.github}>GitHub</TextLink>
            <TextLink href={profile.links.linkedin}>LinkedIn</TextLink>
          </span>
        </div>
      </div>
      <img className="hero__photo" src="/pfp.jpg" alt={`Portrait of ${profile.name.full}`} width="411" height="411" />
    </section>
  );
}
