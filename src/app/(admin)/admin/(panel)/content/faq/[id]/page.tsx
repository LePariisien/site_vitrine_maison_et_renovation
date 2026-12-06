import { notFound } from 'next/navigation';
import { ContentForm } from '@/components/admin/ContentForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { getFaqFormValues } from '@/lib/content-admin/queries';
import { faqFields } from '@/lib/content-admin/schemas';
import { saveFaq } from '../../../../actions/faq';

type AdminEditFaqPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminEditFaqPage({
  params,
}: AdminEditFaqPageProps) {
  const { id } = await params;
  const initialValues = await getFaqFormValues(id);
  if (!initialValues) notFound();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Modifier la question"
        backHref="/admin/content/faq"
        backLabel="← FAQ"
      />
      <ContentForm
        fields={faqFields}
        action={saveFaq.bind(null, id)}
        initialValues={initialValues}
        cancelHref="/admin/content/faq"
      />
    </div>
  );
}
