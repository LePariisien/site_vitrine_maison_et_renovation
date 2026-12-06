import { ContentForm } from '@/components/admin/ContentForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { getContactDetailsFormValues } from '@/lib/content-admin/queries';
import { contactDetailsFields } from '@/lib/content-admin/schemas';
import { saveContactDetails } from '../../../actions/site-content';

export default async function AdminContactDetailsPage() {
  const initialValues = await getContactDetailsFormValues();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Identité & coordonnées"
        description="Nom et logo du site (en-tête), et coordonnées affichées dans la section « Contactez-nous »."
      />
      <ContentForm
        fields={contactDetailsFields}
        action={saveContactDetails}
        initialValues={initialValues}
      />
    </div>
  );
}
