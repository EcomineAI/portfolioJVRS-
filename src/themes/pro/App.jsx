import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { CASE_STUDY_SLUG } from '@data/projects.js';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';

const ProjectDetail = lazy(() => import('./pages/ProjectDetail.jsx'));
const CaseStudy = lazy(() => import('./pages/CaseStudy.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

const toSection = id => <Navigate to={{ pathname: '/', hash: id }} replace />;

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        {/* Pages of the pixel theme that are sections here, so shared links work in both. */}
        <Route path="about" element={toSection('about')} />
        <Route path="projects" element={toSection('projects')} />
        <Route path="contact" element={toSection('contact')} />
        <Route path={`projects/${CASE_STUDY_SLUG}`} element={<Navigate to="/case-study" replace />} />
        <Route path="projects/:slug" element={<ProjectDetail />} />
        <Route path="case-study" element={<CaseStudy />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
