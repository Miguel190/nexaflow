import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { decrypt, type SessionPayload } from './session';

const COOKIE_NAME = 'miabot_session';

/**
 * Verifica la sesión activa. Si no hay sesión válida redirige a /login.
 * Memoizado con cache() para no leer la cookie múltiples veces por request.
 */
export const verifySession = cache(async (): Promise<SessionPayload> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    redirect('/login');
  }

  const payload = await decrypt(token);
  if (!payload || !payload.userId) {
    redirect('/login');
  }

  if (payload.requirePasswordChange) {
    redirect('/login/change-password');
  }

  return payload;
});

/**
 * Retorna los datos del usuario de la sesión actual sin redirigir.
 * Útil para componentes que renderizan opcionalmente según el usuario.
 */
export const getSessionUser = cache(async (): Promise<SessionPayload | null> => {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    return await decrypt(token);
  } catch {
    return null;
  }
});
