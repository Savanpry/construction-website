import { Route, Routes } from 'react-router-dom';
import { SmoothScroll } from '@/components/common/SmoothScroll';
import { MainLayout } from '@/layouts/MainLayout';
import { About } from '@/pages/About/About';
import { Contact } from '@/pages/Contact/Contact';
import { Home } from '@/pages/Home/Home';
import { NotFound } from '@/pages/NotFound/NotFound';
import { ProjectDetails } from '@/pages/Projects/ProjectDetails';
import { Projects } from '@/pages/Projects/Projects';
import { ServiceDetails } from '@/pages/Services/ServiceDetails';
import { Services } from '@/pages/Services/Services';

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
