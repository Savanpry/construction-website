import { ProjectsHero } from '@/sections/projects/ProjectsHero/ProjectsHero';
import { ProjectsIntro } from '@/sections/projects/ProjectsIntro/ProjectsIntro';
import { ProjectsShowcase } from '@/sections/projects/ProjectsShowcase/ProjectsShowcase';
import { ProjectsTransformation } from '@/sections/projects/ProjectsTransformation/ProjectsTransformation';
import { ProjectsClosingCTA } from '@/sections/projects/ProjectsClosingCTA/ProjectsClosingCTA';

export function Projects() {
  return (
    <>
      <ProjectsHero />
      <ProjectsIntro />
      <ProjectsShowcase />
      <ProjectsTransformation />
      <ProjectsClosingCTA />
    </>
  );
}
