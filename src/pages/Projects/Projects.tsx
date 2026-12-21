import { ProjectsHero } from '@/sections/projects/ProjectsHero/ProjectsHero';
import { ProjectsIntro } from '@/sections/projects/ProjectsIntro/ProjectsIntro';
import { ProjectsShowcase } from '@/sections/projects/ProjectsShowcase/ProjectsShowcase';

export function Projects() {
  return (
    <>
      <ProjectsHero />
      <ProjectsIntro />
      <ProjectsShowcase />
    </>
  );
}
