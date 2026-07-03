import { NextRequest, NextResponse } from 'next/server';
import { decrypt } from '@/lib/auth/session';

const COOKIE_NAME = 'miabot_session';

const PUBLIC_PATHS = ['/login', '/api/whatsapp'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Permitir rutas públicas
  if (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith('/_next') ||
    pathname === '/favicon.ico' ||
    pathname === '/'
  ) {
    // Si está en /login y ya tiene sesión válida → redirigir según su rol
    if (pathname === '/login') {
      const token = request.cookies.get(COOKIE_NAME)?.value;
      if (token) {
        const payload = await decrypt(token);
        if (payload?.userId) {
          if (payload.role === 'system_admin') {
            return NextResponse.redirect(new URL('/superadmin', request.url));
          } else {
            return NextResponse.redirect(new URL('/admin', request.url));
          }
        }
      }
    }
    return NextResponse.next();
  }

  // Protección general: obtener sesión
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const payload = await decrypt(token);
  if (!payload?.userId) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Proteger /superadmin/**
  if (pathname.startsWith('/superadmin')) {
    if (payload.role !== 'system_admin') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
  }

  // Proteger /admin/**
  if (pathname.startsWith('/admin')) {
    if (payload.role === 'system_admin') {
      return NextResponse.redirect(new URL('/superadmin', request.url));
    }

    if (pathname === '/admin' && payload.role === 'agent') {
      return NextResponse.redirect(new URL('/admin/chats', request.url));
    }

    if (!payload.companyId) {
       return NextResponse.redirect(new URL('/login', request.url));
    }

    // Control de acceso por rol dentro de su empresa
    if (pathname.startsWith('/admin/users') && payload.role !== 'admin') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }

    if (pathname.startsWith('/admin/settings') && payload.role !== 'admin') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }

    if (pathname.startsWith('/admin/flow') && payload.role === 'agent') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
