import { AboutIntro } from '@/sections/home/AboutIntro/AboutIntro';
import { CompanyStats } from '@/sections/home/CompanyStats/CompanyStats';
import { ConstructionProcess } from '@/sections/home/ConstructionProcess/ConstructionProcess';
import { ContactCTA } from '@/sections/home/ContactCTA/ContactCTA';
import { FeaturedProjects } from '@/sections/home/FeaturedProjects/FeaturedProjects';
import { Hero } from '@/sections/home/Hero/Hero';
import { ServicesPreview } from '@/sections/home/ServicesPreview/ServicesPreview';
import { WhyChooseUs } from '@/sections/home/WhyChooseUs/WhyChooseUs';
import './Home.css';

export function Home() {
  return (
    <>
      <Hero />
      <AboutIntro />
      <CompanyStats />
      <ServicesPreview />
      <FeaturedProjects />
      <WhyChooseUs />
      <ConstructionProcess />
      <ContactCTA />
    </>
  );
}
