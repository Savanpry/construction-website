import { AboutClosingCTA } from '@/sections/about/AboutClosingCTA/AboutClosingCTA';
import { AboutEngineering } from '@/sections/about/AboutEngineering/AboutEngineering';
import { AboutHero } from '@/sections/about/AboutHero/AboutHero';
import { AboutJourney } from '@/sections/about/AboutJourney/AboutJourney';
import { AboutPeople } from '@/sections/about/AboutPeople/AboutPeople';
import { AboutPrinciples } from '@/sections/about/AboutPrinciples/AboutPrinciples';
import { AboutStory } from '@/sections/about/AboutStory/AboutStory';

export function About() {
  return (
    <>
      <AboutHero />
      <AboutStory />
      <AboutPrinciples />
      <AboutEngineering />
      <AboutJourney />
      <AboutPeople />
      <AboutClosingCTA />
    </>
  );
}
