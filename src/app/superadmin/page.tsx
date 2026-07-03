import React from 'react';
import { verifySession } from '@/lib/auth/dal';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { companies, users } from '@/lib/db/schema';
import { asc, eq, sql } from 'drizzle-orm';
import CompaniesClient from './CompaniesClient';

export const metadata = {
  title: 'Global Dashboard — NexaFlow Bot',
};

export default async function SuperAdminPage() {
  const session = await verifySession();

  if (session.role !== 'system_admin') {
    redirect('/admin');
  }

  // Obtener empresas con el número de usuarios
  const companiesList = await db
    .select({
      id: companies.id,
      name: companies.name,
      whatsappPhoneNumberId: companies.whatsappPhoneNumberId,
      maxUsers: companies.maxUsers,
      isActive: companies.isActive,
      createdAt: companies.createdAt,
      userCount: sql<number>`count(${users.id})::int`,
    })
    .from(companies)
    .leftJoin(users, eq(users.companyId, companies.id))
    .groupBy(companies.id)
    .orderBy(asc(companies.createdAt));

  return <CompaniesClient companies={companiesList} />;
}
