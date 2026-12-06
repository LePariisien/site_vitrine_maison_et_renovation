import { ContentForm } from '@/components/admin/ContentForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { verifySession } from '@/lib/auth/dal';
import { projectFields } from '@/lib/content-admin/schemas';
import { saveProject } from '../../../../actions/projects';

export default async function AdminNewProjectPage() {
  await verifySession();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Nouvelle réalisation"
        backHref="/admin/content/projects"
        backLabel="← Réalisations"
      />
      <ContentForm
        fields={projectFields}
        action={saveProject.bind(null, null)}
        initialValues={{ published: 'on' }}
        submitLabel="Créer"
        cancelHref="/admin/content/projects"
      />
    </div>
  );
}
