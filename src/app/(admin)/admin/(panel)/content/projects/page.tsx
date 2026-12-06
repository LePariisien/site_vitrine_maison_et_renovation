import { ContentList } from '@/components/admin/ContentList';
import { PageHeader } from '@/components/admin/PageHeader';
import { listProjects } from '@/lib/content-admin/queries';
import {
  deleteProject,
  moveProject,
  setProjectPublished,
} from '../../../actions/projects';

export default async function AdminProjectListPage() {
  const items = await listProjects();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Réalisations"
        description="L'ordre de cette liste est celui de la page « Réalisations ». Seuls les éléments publiés sont affichés."
      />
      <ContentList
        items={items}
        basePath="/admin/content/projects"
        actions={{
          move: moveProject,
          setPublished: setProjectPublished,
          remove: deleteProject,
        }}
        newLabel="Ajouter une réalisation"
        emptyLabel="Aucune réalisation pour le moment."
        itemLabel="la réalisation"
      />
    </div>
  );
}
