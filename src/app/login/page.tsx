import { getSessionUser } from '@/lib/auth/dal';
import { redirect } from 'next/navigation';
import LoginForm from './LoginForm';

export const metadata = {
  title: 'Iniciar Sesión — NexaFlow Bot',
  description: 'Accede al panel de administración de NexaFlow Bot',
};

export default async function LoginPage() {
  // Si ya tiene sesión activa, redirigir al admin
  const user = await getSessionUser();
  if (user?.userId) {
    redirect('/admin');
  }

  return (
    <main className="min-h-screen bg-midnight-900 flex items-center justify-center p-4">
      <LoginForm />
    </main>
  );
}
