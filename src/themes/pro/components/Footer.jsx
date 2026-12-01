import { useLocation } from 'react-router-dom';
import { profile } from '@data/profile.js';
import { TextLink } from './ui.jsx';

export default function Footer({ onPixel }) {
  const { pathname } = useLocation();
  return (
    <footer className="footer">
      <div className="footer__inner container">
        <p>{profile.name.full}, {profile.location}</p>
        <ul className="links">
          <li><TextLink href={profile.links.github}>GitHub</TextLink></li>
          <li><TextLink href={profile.links.linkedin}>LinkedIn</TextLink></li>
          <li><TextLink href={profile.links.onlinejobs}>OnlineJobs.ph</TextLink></li>
          <li><a className="link" href={`${pathname}?theme=pixel`} onClick={onPixel}>View the pixel-art version</a></li>
        </ul>
      </div>
    </footer>
  );
}
