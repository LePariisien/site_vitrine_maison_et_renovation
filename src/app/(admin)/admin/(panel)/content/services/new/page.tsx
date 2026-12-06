import { ContentForm } from '@/components/admin/ContentForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { verifySession } from '@/lib/auth/dal';
import { serviceFields } from '@/lib/content-admin/schemas';
import { saveService } from '../../../../actions/services';

export default async function AdminNewServicePage() {
  await verifySession();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Nouveau service"
        backHref="/admin/content/services"
        backLabel="← Services"
      />
      <ContentForm
        fields={serviceFields}
        action={saveService.bind(null, null)}
        initialValues={{ published: 'on' }}
        submitLabel="Créer"
        cancelHref="/admin/content/services"
      />
    </div>
  );
}
