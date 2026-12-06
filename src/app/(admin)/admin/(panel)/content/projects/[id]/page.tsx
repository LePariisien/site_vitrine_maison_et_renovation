import { notFound } from 'next/navigation';
import { ContentForm } from '@/components/admin/ContentForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { getProjectFormValues } from '@/lib/content-admin/queries';
import { projectFields } from '@/lib/content-admin/schemas';
import { saveProject } from '../../../../actions/projects';

type AdminEditProjectPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminEditProjectPage({
  params,
}: AdminEditProjectPageProps) {
  const { id } = await params;
  const initialValues = await getProjectFormValues(id);
  if (!initialValues) notFound();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Modifier la réalisation"
        backHref="/admin/content/projects"
        backLabel="← Réalisations"
      />
      <ContentForm
        fields={projectFields}
        action={saveProject.bind(null, id)}
        initialValues={initialValues}
        cancelHref="/admin/content/projects"
      />
    </div>
  );
}
