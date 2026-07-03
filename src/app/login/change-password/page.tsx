import { getSessionUser } from '@/lib/auth/dal';
import { redirect } from 'next/navigation';
import ChangePasswordForm from './ChangePasswordForm';

export const metadata = {
  title: 'Cambio de Contraseña Obligatorio — NexaFlow Bot',
};

export default async function ForceChangePasswordPage() {
  const session = await getSessionUser();

  if (!session || !session.userId) {
    redirect('/login');
  }

  // Si ya cambió su contraseña y no la requiere cambiar más, redirigir al dashboard
  if (!session.requirePasswordChange) {
    if (session.role === 'system_admin') {
      redirect('/superadmin');
    } else {
      redirect('/admin');
    }
  }

  return (
    <main className="min-h-screen bg-midnight-900 flex items-center justify-center p-4">
      <ChangePasswordForm />
    </main>
  );
}
