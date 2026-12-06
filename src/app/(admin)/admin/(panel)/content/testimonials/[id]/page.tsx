import { notFound } from 'next/navigation';
import { ContentForm } from '@/components/admin/ContentForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { getTestimonialFormValues } from '@/lib/content-admin/queries';
import { testimonialFields } from '@/lib/content-admin/schemas';
import { saveTestimonial } from '../../../../actions/testimonials';

type AdminEditTestimonialPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminEditTestimonialPage({
  params,
}: AdminEditTestimonialPageProps) {
  const { id } = await params;
  const initialValues = await getTestimonialFormValues(id);
  if (!initialValues) notFound();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Modifier le témoignage"
        backHref="/admin/content/testimonials"
        backLabel="← Témoignages"
      />
      <ContentForm
        fields={testimonialFields}
        action={saveTestimonial.bind(null, id)}
        initialValues={initialValues}
        cancelHref="/admin/content/testimonials"
      />
    </div>
  );
}
