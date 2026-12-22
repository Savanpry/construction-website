import { ContactHero } from '@/sections/contact/ContactHero/ContactHero';
import { ContactInquiry } from '@/sections/contact/ContactInquiry/ContactInquiry';
import { ContactInformation } from '@/sections/contact/ContactInformation/ContactInformation';

export function Contact() {
  return (
    <>
      <ContactHero />
      <ContactInquiry />
      <ContactInformation />
    </>
  );
}
