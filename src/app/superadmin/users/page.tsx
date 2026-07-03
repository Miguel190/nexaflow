import React from 'react';
import { verifySession } from '@/lib/auth/dal';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { users, companies } from '@/lib/db/schema';
import { asc, eq } from 'drizzle-orm';
import GlobalUsersClient from './GlobalUsersClient';

export const metadata = {
  title: 'Usuarios Globales — NexaFlow Bot',
};

export default async function GlobalUsersPage() {
  const session = await verifySession();

  if (session.role !== 'system_admin') {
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
      companyId: users.companyId,
      companyName: companies.name,
    })
    .from(users)
    .leftJoin(companies, eq(users.companyId, companies.id))
    .orderBy(asc(users.createdAt));

  const companiesList = await db
    .select({ id: companies.id, name: companies.name })
    .from(companies)
    .orderBy(asc(companies.name));

  return <GlobalUsersClient users={userList} companies={companiesList} />;
}
