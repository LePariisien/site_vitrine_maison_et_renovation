import { notFound } from 'next/navigation';
import { ContentForm } from '@/components/admin/ContentForm';
import { ContentList } from '@/components/admin/ContentList';
import { PageHeader } from '@/components/admin/PageHeader';
import { isStaticPageKey, STATIC_PAGE_LABELS } from '@/content/static-pages';
import {
  getStaticPageTitleFormValues,
  listStaticPageSections,
} from '@/lib/content-admin/queries';
import { staticPageTitleFields } from '@/lib/content-admin/schemas';
import {
  deleteStaticPageSection,
  moveStaticPageSection,
  saveStaticPageTitle,
} from '../../../../actions/static-pages';

type AdminStaticPagePageProps = {
  params: Promise<{ pageKey: string }>;
};

export default async function AdminStaticPagePage({
  params,
}: AdminStaticPagePageProps) {
  const { pageKey } = await params;
  if (!isStaticPageKey(pageKey)) notFound();

  const [titleValues, sections] = await Promise.all([
    getStaticPageTitleFormValues(pageKey),
    listStaticPageSections(pageKey),
  ]);
  const basePath = `/admin/content/pages/${pageKey}/sections`;

  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        title={STATIC_PAGE_LABELS[pageKey]}
        description="Le titre et les blocs de texte affichés sur cette page du site."
      />

      <ContentForm
        fields={staticPageTitleFields}
        action={saveStaticPageTitle.bind(null, pageKey)}
        initialValues={
          Object.keys(titleValues).length > 0
            ? titleValues
            : { title: STATIC_PAGE_LABELS[pageKey] }
        }
      />

      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Blocs de contenu
        </h2>
        <ContentList
          items={sections}
          basePath={basePath}
          actions={{
            move: moveStaticPageSection.bind(null, pageKey),
            remove: deleteStaticPageSection.bind(null, pageKey),
          }}
          newLabel="Ajouter un bloc"
          emptyLabel="Aucun bloc pour le moment."
          itemLabel="le bloc"
        />
      </div>
    </div>
  );
}
