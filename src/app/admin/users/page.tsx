import React from 'react';
import { verifySession } from '@/lib/auth/dal';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { asc, eq } from 'drizzle-orm';
import UsersClient from './UsersClient';

export const metadata = {
  title: 'Usuarios — NexaFlow Bot',
};

export default async function UsersPage() {
  const session = await verifySession();

  // Solo admin puede ver esta página (middleware también lo protege, doble seguridad)
  if (session.role !== 'admin') {
    redirect('/admin');
  }

  const userList = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      isActive: users.isActive,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.companyId, session.companyId as string))
    .orderBy(asc(users.createdAt));

  return <UsersClient users={userList} currentUserId={session.userId} />;
}
