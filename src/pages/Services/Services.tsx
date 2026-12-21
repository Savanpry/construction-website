import { ServicesHero } from '@/sections/services/ServicesHero/ServicesHero';
import { ServicesOverview } from '@/sections/services/ServicesOverview/ServicesOverview';
import { ServicesDetails } from '@/sections/services/ServicesDetails/ServicesDetails';
import { ServicesMethodology } from '@/sections/services/ServicesMethodology/ServicesMethodology';
import { ServicesQuality } from '@/sections/services/ServicesQuality/ServicesQuality';
import { ServicesClosingCTA } from '@/sections/services/ServicesClosingCTA/ServicesClosingCTA';

export function Services() {
  return (
    <>
      <ServicesHero />
      <ServicesOverview />
      <ServicesDetails />
      <ServicesMethodology />
      <ServicesQuality />
      <ServicesClosingCTA />
    </>
  );
}
