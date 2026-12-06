import { prisma } from '../src/lib/db.ts';
import { siteConfig } from '../src/config/site.config.ts';
import { heroContent } from '../src/content/hero.ts';
import { servicesContent } from '../src/content/services.ts';
import { projectsContent } from '../src/content/projects.ts';
import { testimonialsContent } from '../src/content/testimonials.ts';
import { faqContent } from '../src/content/faq.ts';
import { ctaContent } from '../src/content/cta.ts';
import { contactContent } from '../src/content/contact.ts';
import { staticPagesContent } from '../src/content/static-pages.ts';

async function main() {
  // Reset (ordre respectant les contraintes de clé étrangère : les
  // dépendants d'abord, puis Media en dernier).
  await prisma.service.deleteMany();
  await prisma.project.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.faqItem.deleteMany();
  await prisma.staticPage.deleteMany();
  await prisma.heroContent.deleteMany();
  await prisma.ctaContent.deleteMany();
  await prisma.siteSettings.deleteMany();
  await prisma.media.deleteMany();

  const logoMedia = await prisma.media.create({
    data: { url: siteConfig.logoPath, altText: `${siteConfig.name} — logo` },
  });

  await prisma.siteSettings.create({
    data: {
      id: 'singleton',
      name: siteConfig.name,
      email: contactContent.email,
      phone: contactContent.phone,
      address: contactContent.address,
      logoMediaId: logoMedia.id,
    },
  });

  const heroMedia = await prisma.media.create({
    data: { url: heroContent.image.src, altText: heroContent.image.alt },
  });

  await prisma.heroContent.create({
    data: {
      id: 'singleton',
      title: heroContent.title,
      subtitle: heroContent.subtitle,
      primaryLabel: heroContent.primaryButton.label,
      primaryHref: heroContent.primaryButton.href,
      secondaryLabel: heroContent.secondaryButton.label,
      secondaryHref: heroContent.secondaryButton.href,
      trustIndicator: heroContent.trustIndicator,
      imageMediaId: heroMedia.id,
    },
  });

  await prisma.ctaContent.create({
    data: {
      id: 'singleton',
      title: ctaContent.title,
      subtitle: ctaContent.subtitle,
      buttonLabel: ctaContent.button.label,
      buttonHref: ctaContent.button.href,
    },
  });

  for (const [index, service] of servicesContent.entries()) {
    const imageMedia = service.image
      ? await prisma.media.create({
          data: { url: service.image.src, altText: service.image.alt },
        })
      : null;

    await prisma.service.create({
      data: {
        title: service.title,
        description: service.description,
        ctaLabel: service.ctaLabel,
        ctaHref: service.ctaHref,
        imageMediaId: imageMedia?.id,
        order: index,
      },
    });
  }

  for (const [index, project] of projectsContent.entries()) {
    const imageMedia = await prisma.media.create({
      data: { url: project.image.src, altText: project.image.alt },
    });

    await prisma.project.create({
      data: {
        title: project.title,
        description: project.description,
        imageMediaId: imageMedia.id,
        order: index,
      },
    });
  }

  for (const [index, testimonial] of testimonialsContent.entries()) {
    await prisma.testimonial.create({
      data: {
        quote: testimonial.quote,
        authorName: testimonial.authorName,
        authorRole: testimonial.authorRole,
        rating: testimonial.rating,
        order: index,
      },
    });
  }

  for (const [index, item] of faqContent.entries()) {
    await prisma.faqItem.create({
      data: {
        question: item.question,
        answer: item.answer,
        order: index,
      },
    });
  }

  for (const [pageKey, page] of Object.entries(staticPagesContent)) {
    await prisma.staticPage.create({
      data: {
        pageKey,
        title: page.title,
        sections: {
          create: page.sections.map((section, index) => ({
            heading: section.heading,
            body: section.body,
            order: index,
          })),
        },
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
