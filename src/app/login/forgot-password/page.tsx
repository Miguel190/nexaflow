import { getSessionUser } from '@/lib/auth/dal';
import { redirect } from 'next/navigation';
import ForgotPasswordForm from './ForgotPasswordForm';

export const metadata = {
  title: 'Recuperar Contraseña — NexaFlow Bot',
  description: 'Solicita un enlace para restablecer tu contraseña de NexaFlow Bot',
};

export default async function ForgotPasswordPage() {
  const user = await getSessionUser();
  if (user?.userId) {
    redirect('/admin');
  }

  return (
    <main className="min-h-screen bg-midnight-900 flex items-center justify-center p-4">
      <ForgotPasswordForm />
    </main>
  );
}
