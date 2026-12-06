import { notFound } from 'next/navigation';
import { ContentForm } from '@/components/admin/ContentForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { isStaticPageKey, STATIC_PAGE_LABELS } from '@/content/static-pages';
import { verifySession } from '@/lib/auth/dal';
import { staticPageSectionFields } from '@/lib/content-admin/schemas';
import { saveStaticPageSection } from '../../../../../../actions/static-pages';

type AdminNewStaticPageSectionProps = {
  params: Promise<{ pageKey: string }>;
};

export default async function AdminNewStaticPageSectionPage({
  params,
}: AdminNewStaticPageSectionProps) {
  const { pageKey } = await params;
  if (!isStaticPageKey(pageKey)) notFound();

  await verifySession();
  const backHref = `/admin/content/pages/${pageKey}`;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Nouveau bloc"
        backHref={backHref}
        backLabel={`← ${STATIC_PAGE_LABELS[pageKey]}`}
      />
      <ContentForm
        fields={staticPageSectionFields}
        action={saveStaticPageSection.bind(null, pageKey, null)}
        initialValues={{}}
        submitLabel="Créer"
        cancelHref={backHref}
      />
    </div>
  );
}
