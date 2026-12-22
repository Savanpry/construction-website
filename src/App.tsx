import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { SmoothScroll } from '@/components/common/SmoothScroll';
import { MainLayout } from '@/layouts/MainLayout';

const Home = lazy(() => import('@/pages/Home/Home').then((m) => ({ default: m.Home })));
const About = lazy(() => import('@/pages/About/About').then((m) => ({ default: m.About })));
const Services = lazy(() => import('@/pages/Services/Services').then((m) => ({ default: m.Services })));
const ServiceDetails = lazy(() =>
  import('@/pages/Services/ServiceDetails').then((m) => ({ default: m.ServiceDetails })),
);
const Projects = lazy(() => import('@/pages/Projects/Projects').then((m) => ({ default: m.Projects })));
const ProjectDetails = lazy(() =>
  import('@/pages/Projects/ProjectDetails').then((m) => ({ default: m.ProjectDetails })),
);
const Contact = lazy(() => import('@/pages/Contact/Contact').then((m) => ({ default: m.Contact })));
const NotFound = lazy(() => import('@/pages/NotFound/NotFound').then((m) => ({ default: m.NotFound })));

export function App() {
  return (
    <>
      <SmoothScroll />
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<ServiceDetails />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:slug" element={<ProjectDetails />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
