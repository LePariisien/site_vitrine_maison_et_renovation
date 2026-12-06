import { ContentForm } from '@/components/admin/ContentForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { getHeroFormValues } from '@/lib/content-admin/queries';
import { heroFields } from '@/lib/content-admin/schemas';
import { saveHero } from '../../../actions/site-content';

export default async function AdminHeroPage() {
  const initialValues = await getHeroFormValues();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Bandeau d'accueil"
        description="La première section de la page d'accueil."
      />
      <ContentForm
        fields={heroFields}
        action={saveHero}
        initialValues={initialValues}
      />
    </div>
  );
}
