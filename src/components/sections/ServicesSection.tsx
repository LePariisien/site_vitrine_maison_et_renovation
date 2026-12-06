import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Section } from '@/components/ui/Section';
import type { Service } from '@/content/services';

type ServicesSectionProps = {
  title: string;
  id?: string;
  services: Service[];
};

export function ServicesSection({ title, id, services }: ServicesSectionProps) {
  return (
    <Section id={id}>
      <div className="flex flex-col gap-10">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          {title}
        </h2>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <Card key={service.id}>
              {service.image && (
                <Card.Image src={service.image.src} alt={service.image.alt} />
              )}
              <Card.Title>{service.title}</Card.Title>
              <Card.Description>{service.description}</Card.Description>
              {service.ctaLabel && service.ctaHref && (
                <Card.Footer>
                  <Button variant="primary" href={service.ctaHref}>
                    {service.ctaLabel}
                  </Button>
                </Card.Footer>
              )}
            </Card>
          ))}
        </div>
      </div>
    </Section>
  );
}
