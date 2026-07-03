'use server';

import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { users, companies } from '@/lib/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

// ─── Schemas ─────────────────────────────────────────────────────────────────

const CreateCompanySchema = z.object({
  companyName: z.string().min(2, { message: 'El nombre de la empresa debe tener al menos 2 caracteres' }),
  adminName: z.string().min(2, { message: 'El nombre del admin debe tener al menos 2 caracteres' }),
  adminEmail: z.string().email({ message: 'Correo inválido' }),
  adminPassword: z.string().min(8, { message: 'Mínimo 8 caracteres para la contraseña' }),
  maxUsers: z.coerce.number().int().min(1, { message: 'Mínimo 1 usuario' }).max(500).default(10),
});

const UpdateCompanySchema = z.object({
  name: z.string().min(2, { message: 'El nombre debe tener al menos 2 caracteres' }),
  whatsappPhoneNumberId: z.string().trim().optional().nullable(),
  maxUsers: z.coerce.number().int().min(1, { message: 'Mínimo 1 usuario' }).max(500),
});

// ─── Types ────────────────────────────────────────────────────────────────────

export type CreateCompanyState = {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
} | undefined;

export type UpdateCompanyState = {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
} | undefined;

// ─── Actions ─────────────────────────────────────────────────────────────────

export async function createCompany(
  _prevState: CreateCompanyState,
  formData: FormData
): Promise<CreateCompanyState> {
  const session = await verifySession();
  if (session.role !== 'system_admin') {
    return { message: 'No tienes permisos para realizar esta acción.' };
  }

  const raw = {
    companyName: formData.get('companyName') as string,
    adminName: formData.get('adminName') as string,
    adminEmail: formData.get('adminEmail') as string,
    adminPassword: formData.get('adminPassword') as string,
    maxUsers: formData.get('maxUsers') ?? 10,
  };

  const parsed = CreateCompanySchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { companyName, adminName, adminEmail, adminPassword, maxUsers } = parsed.data;

  // Verificar que el correo no exista ya en la base global
  const existingUser = await db.select().from(users).where(eq(users.email, adminEmail)).limit(1);
  if (existingUser.length > 0) {
    return { errors: { adminEmail: ['Este correo ya está registrado en el sistema.'] } };
  }

  try {
    await db.transaction(async (tx) => {
      // 1. Crear empresa
      const newCompany = await tx.insert(companies).values({
        name: companyName,
        maxUsers,
        isActive: true,
      }).returning({ id: companies.id });

      const companyId = newCompany[0].id;

      // 2. Crear admin inicial
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      await tx.insert(users).values({
        companyId,
        name: adminName,
        email: adminEmail,
        password: passwordHash,
        role: 'admin',
        isActive: true,
        requirePasswordChange: true,
      });
    });

    revalidatePath('/superadmin');
    return { success: true, message: 'Empresa y administrador creados exitosamente.' };
  } catch (err) {
    console.error('Error creando empresa:', err);
    return { message: 'Ocurrió un error interno al crear la empresa.' };
  }
}

export async function updateCompany(
  _prevState: UpdateCompanyState,
  formData: FormData
): Promise<UpdateCompanyState> {
  const session = await verifySession();
  if (session.role !== 'system_admin') {
    return { message: 'No tienes permisos para realizar esta acción.' };
  }

  const companyId = formData.get('companyId') as string;
  if (!companyId) {
    return { message: 'ID de empresa no proporcionado.' };
  }

  const raw = {
    name: formData.get('name') as string,
    whatsappPhoneNumberId: (formData.get('whatsappPhoneNumberId') as string) || null,
    maxUsers: formData.get('maxUsers'),
  };

  const parsed = UpdateCompanySchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { name, whatsappPhoneNumberId, maxUsers } = parsed.data;

  // Validar que el nuevo límite no sea menor que los usuarios actuales
  const countResult = await db
    .select({ count: sql<number>`count(${users.id})::int` })
    .from(users)
    .where(eq(users.companyId, companyId));

  const currentCount = countResult[0]?.count ?? 0;
  if (maxUsers < currentCount) {
    return {
      errors: {
        maxUsers: [
          `No puedes bajar el límite a ${maxUsers}. La empresa ya tiene ${currentCount} usuario(s) registrado(s).`,
        ],
      },
    };
  }

  try {
    await db.update(companies)
      .set({
        name,
        whatsappPhoneNumberId: whatsappPhoneNumberId || null,
        maxUsers,
        updatedAt: new Date(),
      })
      .where(eq(companies.id, companyId));

    revalidatePath('/superadmin');
    return { success: true, message: 'Empresa actualizada correctamente.' };
  } catch (err) {
    console.error('Error actualizando empresa:', err);
    return { message: 'Ocurrió un error interno al actualizar la empresa.' };
  }
}

export async function toggleCompanyActive(companyId: string, isActive: boolean): Promise<{ success: boolean; message: string }> {
  const session = await verifySession();
  if (session.role !== 'system_admin') {
    return { success: false, message: 'Sin permisos.' };
  }

  await db.update(companies)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(companies.id, companyId));

  revalidatePath('/superadmin');
  return { success: true, message: isActive ? 'Empresa activada.' : 'Empresa suspendida.' };
}

// ─── Global user management actions (for superadmin) ─────────────────────────

export async function globalToggleUserActive(userId: string, isActive: boolean): Promise<{ success: boolean; message: string }> {
  const session = await verifySession();
  if (session.role !== 'system_admin') {
    return { success: false, message: 'Sin permisos.' };
  }

  await db.update(users)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(users.id, userId));

  revalidatePath('/superadmin/users');
  return { success: true, message: isActive ? 'Usuario activado.' : 'Usuario desactivado.' };
}

export async function globalUpdateUserRole(userId: string, newRole: string): Promise<{ success: boolean; message: string }> {
  const session = await verifySession();
  if (session.role !== 'system_admin') {
    return { success: false, message: 'Sin permisos.' };
  }

  await db.update(users)
    .set({ role: newRole, updatedAt: new Date() })
    .where(eq(users.id, userId));

  revalidatePath('/superadmin/users');
  return { success: true, message: 'Rol actualizado.' };
}
