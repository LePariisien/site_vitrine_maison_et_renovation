import { notFound } from 'next/navigation';
import { ContentForm } from '@/components/admin/ContentForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { isStaticPageKey, STATIC_PAGE_LABELS } from '@/content/static-pages';
import { getStaticPageSectionFormValues } from '@/lib/content-admin/queries';
import { staticPageSectionFields } from '@/lib/content-admin/schemas';
import { saveStaticPageSection } from '../../../../../../actions/static-pages';

type AdminEditStaticPageSectionProps = {
  params: Promise<{ pageKey: string; sectionId: string }>;
};

export default async function AdminEditStaticPageSectionPage({
  params,
}: AdminEditStaticPageSectionProps) {
  const { pageKey, sectionId } = await params;
  if (!isStaticPageKey(pageKey)) notFound();

  const initialValues = await getStaticPageSectionFormValues(
    pageKey,
    sectionId,
  );
  if (!initialValues) notFound();

  const backHref = `/admin/content/pages/${pageKey}`;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Modifier le bloc"
        backHref={backHref}
        backLabel={`← ${STATIC_PAGE_LABELS[pageKey]}`}
      />
      <ContentForm
        fields={staticPageSectionFields}
        action={saveStaticPageSection.bind(null, pageKey, sectionId)}
        initialValues={initialValues}
        cancelHref={backHref}
      />
    </div>
  );
}
