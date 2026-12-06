import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/admin/LoginForm';
import { getAdminUser } from '@/lib/auth/dal';

export default async function AdminLoginPage() {
  if (await getAdminUser()) {
    redirect('/admin');
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-8 px-4">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">
        Connexion à l&apos;administration
      </h1>
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <LoginForm />
      </div>
    </main>
  );
}
