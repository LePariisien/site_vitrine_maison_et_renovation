import { ContentList } from '@/components/admin/ContentList';
import { PageHeader } from '@/components/admin/PageHeader';
import { listTestimonials } from '@/lib/content-admin/queries';
import {
  deleteTestimonial,
  moveTestimonial,
  setTestimonialPublished,
} from '../../../actions/testimonials';

export default async function AdminTestimonialsPage() {
  const items = await listTestimonials();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Témoignages"
        description="L'ordre de cette liste est celui du carrousel. Seuls les éléments publiés sont affichés."
      />
      <ContentList
        items={items}
        basePath="/admin/content/testimonials"
        actions={{
          move: moveTestimonial,
          setPublished: setTestimonialPublished,
          remove: deleteTestimonial,
        }}
        newLabel="Ajouter un témoignage"
        emptyLabel="Aucun témoignage pour le moment."
        itemLabel="le témoignage de"
      />
    </div>
  );
}
