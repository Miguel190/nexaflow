import { getSessionUser } from '@/lib/auth/dal';
import { redirect } from 'next/navigation';
import ResetPasswordForm from './ResetPasswordForm';

export const metadata = {
  title: 'Restablecer Contraseña — NexaFlow Bot',
  description: 'Ingresa tu nueva contraseña para recuperar el acceso a tu cuenta',
};

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ResetPasswordPage({ searchParams }: PageProps) {
  const user = await getSessionUser();
  if (user?.userId) {
    redirect('/admin');
  }

  const resolvedParams = await searchParams;
  const token = typeof resolvedParams.token === 'string' ? resolvedParams.token : undefined;

  return (
    <main className="min-h-screen bg-midnight-900 flex items-center justify-center p-4">
      <ResetPasswordForm token={token} />
    </main>
  );
}
