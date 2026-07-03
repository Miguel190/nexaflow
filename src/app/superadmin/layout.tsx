import { verifySession } from '@/lib/auth/dal';
import { redirect } from 'next/navigation';
import { logout } from '@/app/actions/auth';
import SuperAdminNav from './SuperAdminNav';

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await verifySession();

  if (session.role !== 'system_admin') {
    redirect('/admin');
  }

  return (
    <div className="flex h-screen bg-midnight-950 text-slate-200">
      {/* Sidebar Global */}
      <aside className="w-64 bg-midnight-900 border-r border-midnight-800 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-midnight-800">
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-blue to-neon-purple">
            NexaFlow SaaS
          </span>
        </div>

        <SuperAdminNav />

        <div className="p-4 border-t border-midnight-800">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center text-xs font-bold text-midnight-900">
              {session.name.charAt(0).toUpperCase()}
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-white truncate">{session.name}</p>
              <p className="text-xs font-medium text-slate-400">Super Admin</p>
            </div>
          </div>
          <form action={logout} className="mt-4">
            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-midnight-800 hover:bg-midnight-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-neon-blue focus:ring-offset-midnight-900 transition-colors duration-200"
            >
              Cerrar Sesión
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 flex items-center justify-between px-8 bg-midnight-900 border-b border-midnight-800">
          <h1 className="text-xl font-semibold text-white">Panel de Control Global</h1>
        </header>
        <div className="flex-1 overflow-y-auto p-8 bg-midnight-950">
          {children}
        </div>
      </main>
    </div>
  );
}
