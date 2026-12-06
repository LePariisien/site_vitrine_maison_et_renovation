import { Card } from '@/components/ui/Card';
import { Section } from '@/components/ui/Section';
import { getProjects } from '@/lib/content';

export const dynamic = 'force-dynamic';

export default async function RealisationsPage() {
  const projects = await getProjects();

  return (
    <Section>
      <div className="flex flex-col gap-10">
        <h1 className="font-serif text-4xl font-semibold text-ink sm:text-5xl">
          Réalisations
        </h1>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id}>
              <Card.Image src={project.image.src} alt={project.image.alt} />
              <Card.Title>{project.title}</Card.Title>
              <Card.Description>{project.description}</Card.Description>
            </Card>
          ))}
        </div>
      </div>
    </Section>
  );
}
