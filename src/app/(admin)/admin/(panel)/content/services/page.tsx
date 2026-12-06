import { ContentList } from '@/components/admin/ContentList';
import { PageHeader } from '@/components/admin/PageHeader';
import { listServices } from '@/lib/content-admin/queries';
import {
  deleteService,
  moveService,
  setServicePublished,
} from '../../../actions/services';

export default async function AdminServiceListPage() {
  const items = await listServices();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Services"
        description="L'ordre de cette liste est celui du site. Seuls les éléments publiés sont affichés."
      />
      <ContentList
        items={items}
        basePath="/admin/content/services"
        actions={{
          move: moveService,
          setPublished: setServicePublished,
          remove: deleteService,
        }}
        newLabel="Ajouter un service"
        emptyLabel="Aucun service pour le moment."
        itemLabel="le service"
      />
    </div>
  );
}
