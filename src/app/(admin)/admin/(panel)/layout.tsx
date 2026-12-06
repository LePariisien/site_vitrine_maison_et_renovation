import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { verifySession } from '@/lib/auth/dal';
import { logout } from '../actions/auth';

export default async function AdminPanelLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await verifySession();

  return (
    <div className="md:flex">
      <AdminSidebar email={user.email} logoutAction={logout} />
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
