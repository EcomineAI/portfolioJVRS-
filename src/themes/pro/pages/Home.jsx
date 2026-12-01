// Everything an employer needs in one scroll.
import Activity from '../sections/Activity.jsx';
import Certificates from '../sections/Certificates.jsx';
import Contact from '../sections/Contact.jsx';
import Experience from '../sections/Experience.jsx';
import Hero from '../sections/Hero.jsx';
import MoreWork from '../sections/MoreWork.jsx';
import Projects from '../sections/Projects.jsx';
import Skills from '../sections/Skills.jsx';
import { useTitle } from '../hooks/useTitle.js';

export default function Home() {
  useTitle();
  return (
    <>
      <Hero />
      <Projects />
      <Experience />
      <Skills />
      <Certificates />
      <Activity />
      <MoreWork />
      <Contact />
    </>
  );
}
