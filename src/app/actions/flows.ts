'use server';

import { db } from '@/lib/db';
import { flows } from '@/lib/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function saveFlow(nodesJson: string) {
  const session = await verifySession();
  if (!session.companyId) throw new Error('No company session found');

  // Verificar si ya existe un flujo (SaaS simple: un flujo activo por empresa)
  const existing = await db
    .select()
    .from(flows)
    .where(eq(flows.companyId, session.companyId))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(flows)
      .set({ 
        nodes: nodesJson, 
        updatedAt: new Date() 
      })
      .where(eq(flows.id, existing[0].id));
  } else {
    await db.insert(flows).values({
      companyId: session.companyId,
      name: 'Flujo Principal',
      nodes: nodesJson,
      isActive: true,
    });
  }

  revalidatePath('/admin/flow');
  return { success: true };
}

export async function getFlow() {
  const session = await verifySession();
  if (!session.companyId) return null;

  const result = await db
    .select()
    .from(flows)
    .where(eq(flows.companyId, session.companyId))
    .limit(1);

  return result[0] || null;
}
