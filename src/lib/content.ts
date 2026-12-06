import { siteConfig } from '@/config/site.config';
import { prisma } from '@/lib/db';
import type { ContactContent } from '@/content/contact';
import type { CtaContent } from '@/content/cta';
import type { FaqItem } from '@/content/faq';
import type { HeroContent } from '@/content/hero';
import type { Project } from '@/content/projects';
import type { Service } from '@/content/services';
import {
  staticPagesContent,
  type StaticPageData,
  type StaticPageKey,
} from '@/content/static-pages';
import type { Testimonial } from '@/content/testimonials';

const publishedInOrder = {
  where: { published: true },
  orderBy: { order: 'asc' },
} as const;

const DEFAULT_LOGO_HEIGHT = 64;

export type SiteIdentity = {
  name: string;
  logoUrl: string;
  logoAlt: string;
  logoHeight: number;
};

export async function getSiteIdentity(): Promise<SiteIdentity> {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: 'singleton' },
    include: { logo: true },
  });

  return {
    name: settings?.name ?? siteConfig.name,
    logoUrl: settings?.logo?.url ?? siteConfig.logoPath,
    logoAlt:
      settings?.logo?.altText ?? `Logo de ${settings?.name ?? siteConfig.name}`,
    logoHeight: settings?.logoHeight ?? DEFAULT_LOGO_HEIGHT,
  };
}

export async function getHeroContent(): Promise<HeroContent | null> {
  const hero = await prisma.heroContent.findUnique({
    where: { id: 'singleton' },
    include: { image: true },
  });
  if (!hero) return null;

  return {
    title: hero.title,
    subtitle: hero.subtitle,
    primaryButton: { label: hero.primaryLabel, href: hero.primaryHref },
    secondaryButton: { label: hero.secondaryLabel, href: hero.secondaryHref },
    trustIndicator: hero.trustIndicator ?? undefined,
    image: { src: hero.image.url, alt: hero.image.altText ?? '' },
  };
}

export async function getCtaContent(): Promise<CtaContent | null> {
  const cta = await prisma.ctaContent.findUnique({
    where: { id: 'singleton' },
  });
  if (!cta) return null;

  return {
    title: cta.title,
    subtitle: cta.subtitle ?? undefined,
    button: { label: cta.buttonLabel, href: cta.buttonHref },
  };
}

export async function getContactContent(): Promise<ContactContent | null> {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: 'singleton' },
  });
  if (!settings) return null;

  return {
    email: settings.email,
    phone: settings.phone ?? undefined,
    address: settings.address ?? undefined,
  };
}

export async function getServices(): Promise<Service[]> {
  const services = await prisma.service.findMany({
    ...publishedInOrder,
    include: { image: true },
  });

  return services.map((service) => ({
    id: service.id,
    title: service.title,
    description: service.description,
    ctaLabel: service.ctaLabel ?? undefined,
    ctaHref: service.ctaHref ?? undefined,
    image: service.image
      ? { src: service.image.url, alt: service.image.altText ?? '' }
      : undefined,
  }));
}

export async function getProjects(): Promise<Project[]> {
  const projects = await prisma.project.findMany({
    ...publishedInOrder,
    include: { image: true },
  });

  return projects.map((project) => ({
    id: project.id,
    title: project.title,
    description: project.description,
    image: { src: project.image.url, alt: project.image.altText ?? '' },
  }));
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const testimonials = await prisma.testimonial.findMany(publishedInOrder);

  return testimonials.map((testimonial) => ({
    id: testimonial.id,
    quote: testimonial.quote,
    authorName: testimonial.authorName,
    authorRole: testimonial.authorRole ?? undefined,
    rating: testimonial.rating ?? undefined,
  }));
}

export async function getFaqItems(): Promise<FaqItem[]> {
  const items = await prisma.faqItem.findMany(publishedInOrder);

  return items.map((item) => ({
    id: item.id,
    question: item.question,
    answer: item.answer,
  }));
}

export async function getStaticPage(
  pageKey: StaticPageKey,
): Promise<StaticPageData> {
  const page = await prisma.staticPage.findUnique({
    where: { pageKey },
    include: {
      sections: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] },
    },
  });
  if (!page) return staticPagesContent[pageKey];

  return {
    title: page.title,
    sections: page.sections.map((section) => ({
      heading: section.heading,
      body: section.body,
    })),
  };
}
