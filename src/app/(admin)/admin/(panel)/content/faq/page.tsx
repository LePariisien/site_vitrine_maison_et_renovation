import { ContentList } from '@/components/admin/ContentList';
import { PageHeader } from '@/components/admin/PageHeader';
import { listFaqItems } from '@/lib/content-admin/queries';
import { deleteFaq, moveFaq, setFaqPublished } from '../../../actions/faq';

export default async function AdminFaqPage() {
  const items = await listFaqItems();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="FAQ"
        description="L'ordre de cette liste est celui du site. Seuls les éléments publiés sont affichés."
      />
      <ContentList
        items={items}
        basePath="/admin/content/faq"
        actions={{
          move: moveFaq,
          setPublished: setFaqPublished,
          remove: deleteFaq,
        }}
        newLabel="Ajouter une question"
        emptyLabel="Aucune question pour le moment."
        itemLabel="la question"
      />
    </div>
  );
}
