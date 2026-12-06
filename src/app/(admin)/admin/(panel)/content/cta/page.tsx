import { ContentForm } from '@/components/admin/ContentForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { getCtaFormValues } from '@/lib/content-admin/queries';
import { ctaFields } from '@/lib/content-admin/schemas';
import { saveCta } from '../../../actions/site-content';

export default async function AdminCtaPage() {
  const initialValues = await getCtaFormValues();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Appel à l’action"
        description="Le bloc affiché entre les services et les témoignages."
      />
      <ContentForm
        fields={ctaFields}
        action={saveCta}
        initialValues={initialValues}
      />
    </div>
  );
}
