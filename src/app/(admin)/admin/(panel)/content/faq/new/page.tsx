import { ContentForm } from '@/components/admin/ContentForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { faqFields } from '@/lib/content-admin/schemas';
import { verifySession } from '@/lib/auth/dal';
import { saveFaq } from '../../../../actions/faq';

export default async function AdminNewFaqPage() {
  await verifySession();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Nouvelle question"
        backHref="/admin/content/faq"
        backLabel="← FAQ"
      />
      <ContentForm
        fields={faqFields}
        action={saveFaq.bind(null, null)}
        initialValues={{ published: 'on' }}
        submitLabel="Créer"
        cancelHref="/admin/content/faq"
      />
    </div>
  );
}
