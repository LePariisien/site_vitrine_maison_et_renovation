import { ContentForm } from '@/components/admin/ContentForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { verifySession } from '@/lib/auth/dal';
import { testimonialFields } from '@/lib/content-admin/schemas';
import { saveTestimonial } from '../../../../actions/testimonials';

export default async function AdminNewTestimonialPage() {
  await verifySession();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Nouveau témoignage"
        backHref="/admin/content/testimonials"
        backLabel="← Témoignages"
      />
      <ContentForm
        fields={testimonialFields}
        action={saveTestimonial.bind(null, null)}
        initialValues={{ published: 'on' }}
        submitLabel="Créer"
        cancelHref="/admin/content/testimonials"
      />
    </div>
  );
}
