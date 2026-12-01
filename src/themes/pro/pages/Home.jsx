// The project showcase first, then everything an employer needs in one scroll.
import Activity from '../sections/Activity.jsx';
import Certificates from '../sections/Certificates.jsx';
import Contact from '../sections/Contact.jsx';
import Experience from '../sections/Experience.jsx';
import MoreWork from '../sections/MoreWork.jsx';
import Projects from '../sections/Projects.jsx';
import Showcase from '../sections/Showcase.jsx';
import Skills from '../sections/Skills.jsx';
import { useTitle } from '../hooks/useTitle.js';

export default function Home() {
  useTitle();
  return (
    <>
      <Showcase />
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
