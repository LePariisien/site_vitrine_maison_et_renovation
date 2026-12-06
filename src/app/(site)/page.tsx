import { ContactSection } from '@/components/sections/ContactSection';
import { CTASection } from '@/components/sections/CTASection';
import { FAQSection } from '@/components/sections/FAQSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { ServicesSection } from '@/components/sections/ServicesSection';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';
import {
  getContactContent,
  getCtaContent,
  getFaqItems,
  getHeroContent,
  getServices,
  getTestimonials,
} from '@/lib/content';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [hero, services, cta, testimonials, faqItems, contact] =
    await Promise.all([
      getHeroContent(),
      getServices(),
      getCtaContent(),
      getTestimonials(),
      getFaqItems(),
      getContactContent(),
    ]);

  return (
    <>
      {hero && <HeroSection content={hero} />}
      {services.length > 0 && (
        <ServicesSection
          title="Nos services"
          id="services"
          services={services}
        />
      )}
      {cta && <CTASection content={cta} />}
      {testimonials.length > 0 && (
        <TestimonialsSection
          title="Ils nous font confiance"
          testimonials={testimonials}
        />
      )}
      {faqItems.length > 0 && (
        <FAQSection title="Questions fréquentes" items={faqItems} />
      )}
      {contact && (
        <ContactSection title="Contactez-nous" id="contact" contact={contact} />
      )}
    </>
  );
}
