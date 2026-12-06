import { verifySession } from '@/lib/auth/dal';
import { prisma } from '@/lib/db';
import type { FormValues } from './fields';

// Valeurs initiales des formulaires d'édition (chaînes, null -> vide).
// Chaque fonction revérifie la session (DAL).

export async function getHeroFormValues(): Promise<FormValues> {
  await verifySession();

  const hero = await prisma.heroContent.findUnique({
    where: { id: 'singleton' },
    include: { image: true },
  });
  if (!hero) return {};

  return {
    title: hero.title,
    subtitle: hero.subtitle,
    primaryLabel: hero.primaryLabel,
    primaryHref: hero.primaryHref,
    secondaryLabel: hero.secondaryLabel,
    secondaryHref: hero.secondaryHref,
    trustIndicator: hero.trustIndicator ?? '',
    imageUrl: hero.image.url,
    imageAlt: hero.image.altText ?? '',
  };
}

export async function getCtaFormValues(): Promise<FormValues> {
  await verifySession();

  const cta = await prisma.ctaContent.findUnique({
    where: { id: 'singleton' },
  });
  if (!cta) return {};

  return {
    title: cta.title,
    subtitle: cta.subtitle ?? '',
    buttonLabel: cta.buttonLabel,
    buttonHref: cta.buttonHref,
  };
}

export async function getContactDetailsFormValues(): Promise<FormValues> {
  await verifySession();

  const settings = await prisma.siteSettings.findUnique({
    where: { id: 'singleton' },
    include: { logo: true },
  });
  if (!settings) return {};

  return {
    siteName: settings.name,
    logoUrl: settings.logo?.url ?? '',
    logoHeight: String(settings.logoHeight),
    email: settings.email,
    phone: settings.phone ?? '',
    address: settings.address ?? '',
  };
}

export type AdminListItem = {
  id: string;
  title: string;
  subtitle: string;
  published: boolean;
};

function preview(value: string, length = 100): string {
  const flat = value.replace(/\s+/g, ' ').trim();
  return flat.length > length ? `${flat.slice(0, length)}…` : flat;
}

const orderedWithTieBreak = [{ order: 'asc' }, { createdAt: 'asc' }] as const;

export async function listFaqItems(): Promise<AdminListItem[]> {
  await verifySession();

  const items = await prisma.faqItem.findMany({
    orderBy: [...orderedWithTieBreak],
  });
  return items.map((item) => ({
    id: item.id,
    title: item.question,
    subtitle: preview(item.answer),
    published: item.published,
  }));
}

export async function getFaqFormValues(id: string): Promise<FormValues | null> {
  await verifySession();

  const item = await prisma.faqItem.findUnique({ where: { id } });
  if (!item) return null;

  return {
    question: item.question,
    answer: item.answer,
    published: item.published ? 'on' : '',
  };
}

export async function listTestimonials(): Promise<AdminListItem[]> {
  await verifySession();

  const items = await prisma.testimonial.findMany({
    orderBy: [...orderedWithTieBreak],
  });
  return items.map((item) => ({
    id: item.id,
    title: item.authorRole
      ? `${item.authorName} — ${item.authorRole}`
      : item.authorName,
    subtitle: preview(item.quote),
    published: item.published,
  }));
}

export async function getTestimonialFormValues(
  id: string,
): Promise<FormValues | null> {
  await verifySession();

  const item = await prisma.testimonial.findUnique({ where: { id } });
  if (!item) return null;

  return {
    quote: item.quote,
    authorName: item.authorName,
    authorRole: item.authorRole ?? '',
    rating: item.rating === null ? '' : String(item.rating),
    published: item.published ? 'on' : '',
  };
}

export async function listServices(): Promise<AdminListItem[]> {
  await verifySession();

  const items = await prisma.service.findMany({
    orderBy: [...orderedWithTieBreak],
  });
  return items.map((item) => ({
    id: item.id,
    title: item.title,
    subtitle: preview(item.description),
    published: item.published,
  }));
}

export async function getServiceFormValues(
  id: string,
): Promise<FormValues | null> {
  await verifySession();

  const item = await prisma.service.findUnique({
    where: { id },
    include: { image: true },
  });
  if (!item) return null;

  return {
    title: item.title,
    description: item.description,
    ctaLabel: item.ctaLabel ?? '',
    ctaHref: item.ctaHref ?? '',
    imageUrl: item.image?.url ?? '',
    imageAlt: item.image?.altText ?? '',
    published: item.published ? 'on' : '',
  };
}

export async function listProjects(): Promise<AdminListItem[]> {
  await verifySession();

  const items = await prisma.project.findMany({
    orderBy: [...orderedWithTieBreak],
  });
  return items.map((item) => ({
    id: item.id,
    title: item.title,
    subtitle: preview(item.description),
    published: item.published,
  }));
}

export async function getProjectFormValues(
  id: string,
): Promise<FormValues | null> {
  await verifySession();

  const item = await prisma.project.findUnique({
    where: { id },
    include: { image: true },
  });
  if (!item) return null;

  return {
    title: item.title,
    description: item.description,
    imageUrl: item.image.url,
    imageAlt: item.image.altText ?? '',
    published: item.published ? 'on' : '',
  };
}

export type ContentCount = { total: number; published: number };

export type ContentOverview = {
  services: ContentCount;
  projects: ContentCount;
  testimonials: ContentCount;
  faq: ContentCount;
};

async function countContent(model: {
  count: (args?: { where?: { published: boolean } }) => Promise<number>;
}): Promise<ContentCount> {
  const [total, published] = await Promise.all([
    model.count(),
    model.count({ where: { published: true } }),
  ]);
  return { total, published };
}

export async function getContentOverview(): Promise<ContentOverview> {
  await verifySession();

  const [services, projects, testimonials, faq] = await Promise.all([
    countContent(prisma.service),
    countContent(prisma.project),
    countContent(prisma.testimonial),
    countContent(prisma.faqItem),
  ]);

  return { services, projects, testimonials, faq };
}

export async function getStaticPageTitleFormValues(
  pageKey: string,
): Promise<FormValues> {
  await verifySession();

  const page = await prisma.staticPage.findUnique({ where: { pageKey } });
  if (!page) return {};

  return { title: page.title };
}

export type StaticPageSectionListItem = {
  id: string;
  title: string;
  subtitle?: string;
};

export async function listStaticPageSections(
  pageKey: string,
): Promise<StaticPageSectionListItem[]> {
  await verifySession();

  const page = await prisma.staticPage.findUnique({
    where: { pageKey },
    include: {
      sections: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] },
    },
  });
  if (!page) return [];

  return page.sections.map((section) => ({
    id: section.id,
    title: section.heading ?? preview(section.body, 60),
    subtitle: section.heading ? preview(section.body) : undefined,
  }));
}

export async function getStaticPageSectionFormValues(
  pageKey: string,
  sectionId: string,
): Promise<FormValues | null> {
  await verifySession();

  const section = await prisma.staticPageSection.findFirst({
    where: { id: sectionId, page: { pageKey } },
  });
  if (!section) return null;

  return {
    heading: section.heading ?? '',
    body: section.body,
  };
}
