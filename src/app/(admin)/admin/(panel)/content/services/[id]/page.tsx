import { notFound } from 'next/navigation';
import { ContentForm } from '@/components/admin/ContentForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { getServiceFormValues } from '@/lib/content-admin/queries';
import { serviceFields } from '@/lib/content-admin/schemas';
import { saveService } from '../../../../actions/services';

type AdminEditServicePageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminEditServicePage({
  params,
}: AdminEditServicePageProps) {
  const { id } = await params;
  const initialValues = await getServiceFormValues(id);
  if (!initialValues) notFound();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Modifier le service"
        backHref="/admin/content/services"
        backLabel="← Services"
      />
      <ContentForm
        fields={serviceFields}
        action={saveService.bind(null, id)}
        initialValues={initialValues}
        cancelHref="/admin/content/services"
      />
    </div>
  );
}
