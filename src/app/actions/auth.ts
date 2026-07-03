'use server';

import { z } from 'zod';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { eq, and, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { users, companies, passwordResetTokens } from '@/lib/db/schema';
import { createSession, deleteSession } from '@/lib/auth/session';
import { verifySession, getSessionUser } from '@/lib/auth/dal';

// ─── Schemas de validación ───────────────────────────────────────────────────

const LoginSchema = z.object({
  email: z.string().email({ message: 'Correo electrónico inválido' }),
  password: z.string().min(1, { message: 'La contraseña es requerida' }),
});

const ChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { message: 'Ingresa tu contraseña actual' }),
    newPassword: z
      .string()
      .min(8, { message: 'Mínimo 8 caracteres' })
      .regex(/[A-Za-z]/, { message: 'Debe contener al menos una letra' })
      .regex(/[0-9]/, { message: 'Debe contener al menos un número' })
      .regex(/[^A-Za-z0-9]/, { message: 'Debe contener al menos un carácter especial' }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

// ─── Tipos de estado ─────────────────────────────────────────────────────────

export type LoginState = {
  errors?: { email?: string[]; password?: string[] };
  message?: string;
} | undefined;

export type ChangePasswordState = {
  errors?: {
    currentPassword?: string[];
    newPassword?: string[];
    confirmPassword?: string[];
  };
  message?: string;
  success?: boolean;
} | undefined;

// ─── Actions ─────────────────────────────────────────────────────────────────

/**
 * Server Action: Login
 */
export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const raw = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  };

  const parsed = LoginSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { email, password } = parsed.data;

  // Buscar usuario en DB
  const result = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  const user = result[0];

  if (!user || !user.isActive) {
    return { message: 'Credenciales incorrectas o cuenta inactiva.' };
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    return { message: 'Credenciales incorrectas o cuenta inactiva.' };
  }

  // Crear sesión con companyId y requirePasswordChange
  await createSession(user.id, user.companyId, user.role, user.name, user.email, user.requirePasswordChange);
  
  if (user.requirePasswordChange) {
    redirect('/login/change-password');
  } else if (user.role === 'system_admin') {
    redirect('/superadmin');
  } else {
    redirect('/admin');
  }
}

/**
 * Server Action: Logout
 */
export async function logout(): Promise<void> {
  await deleteSession();
  redirect('/login');
}

/**
 * Server Action: Cambiar Contraseña
 */
export async function changePassword(
  _prevState: ChangePasswordState,
  formData: FormData
): Promise<ChangePasswordState> {
  const session = await verifySession();

  const raw = {
    currentPassword: formData.get('currentPassword') as string,
    newPassword: formData.get('newPassword') as string,
    confirmPassword: formData.get('confirmPassword') as string,
  };

  const parsed = ChangePasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { currentPassword, newPassword } = parsed.data;

  // Obtener usuario de DB para verificar contraseña actual
  const result = await db
    .select()
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  const user = result[0];
  if (!user) {
    return { message: 'Usuario no encontrado.' };
  }

  const passwordMatch = await bcrypt.compare(currentPassword, user.password);
  if (!passwordMatch) {
    return { errors: { currentPassword: ['Contraseña actual incorrecta'] } };
  }

  const newHash = await bcrypt.hash(newPassword, 12);

  await db
    .update(users)
    .set({ password: newHash, updatedAt: new Date() })
    .where(eq(users.id, session.userId));

  return { success: true, message: 'Contraseña actualizada exitosamente.' };
}

/**
 * Server Action: Crear usuario (solo admin de una empresa)
 */
const CreateUserSchema = z.object({
  name: z.string().min(2, { message: 'El nombre debe tener al menos 2 caracteres' }),
  email: z.string().email({ message: 'Correo inválido' }),
  role: z.enum(['admin', 'supervisor', 'agent']),
  password: z.string().min(8, { message: 'Mínimo 8 caracteres' }),
});

export type CreateUserState = {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
} | undefined;

export async function createUser(
  _prevState: CreateUserState,
  formData: FormData
): Promise<CreateUserState> {
  const session = await verifySession();
  if (session.role !== 'admin' || !session.companyId) {
    return { message: 'No tienes permisos para realizar esta acción en esta empresa.' };
  }

  const raw = {
    name: formData.get('name') as string,
    email: formData.get('email') as string,
    role: formData.get('role') as string,
    password: formData.get('password') as string,
  };

  const parsed = CreateUserSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { name, email, role, password } = parsed.data;

  // Verificar que no exista a nivel global (el correo debe ser único)
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    return { errors: { email: ['Este correo ya está registrado'] } };
  }

  // Verificar límite de usuarios de la empresa
  const company = await db.select({ maxUsers: companies.maxUsers }).from(companies).where(eq(companies.id, session.companyId as string)).limit(1);
  if (company.length > 0) {
    const countResult = await db
      .select({ count: sql<number>`count(${users.id})::int` })
      .from(users)
      .where(eq(users.companyId, session.companyId as string));
    const currentCount = countResult[0]?.count ?? 0;
    if (currentCount >= company[0].maxUsers) {
      return { message: `Has alcanzado el límite de ${company[0].maxUsers} usuario(s) para tu plan. Contacta al administrador del sistema para aumentar el límite.` };
    }
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await db.insert(users).values({ 
    companyId: session.companyId, 
    name, 
    email, 
    role, 
    password: passwordHash, 
    isActive: true 
  });

  revalidatePath('/admin/users');
  return { success: true, message: 'Usuario creado exitosamente.' };
}

/**
 * Server Action: Actualizar rol de usuario (aislado por tenant)
 */
export async function updateUserRole(userId: string, newRole: string): Promise<{ success: boolean; message: string }> {
  const session = await verifySession();
  if (session.role !== 'admin' || !session.companyId) {
    return { success: false, message: 'Sin permisos.' };
  }
  
  await db.update(users)
    .set({ role: newRole, updatedAt: new Date() })
    .where(and(eq(users.id, userId), eq(users.companyId, session.companyId)));
    
  return { success: true, message: 'Rol actualizado.' };
}

/**
 * Server Action: Activar/Desactivar usuario (aislado por tenant)
 */
export async function toggleUserActive(userId: string, isActive: boolean): Promise<{ success: boolean; message: string }> {
  const session = await verifySession();
  if (session.role !== 'admin' || !session.companyId) {
    return { success: false, message: 'Sin permisos.' };
  }
  
  await db.update(users)
    .set({ isActive, updatedAt: new Date() })
    .where(and(eq(users.id, userId), eq(users.companyId, session.companyId)));
    
  return { success: true, message: isActive ? 'Usuario activado.' : 'Usuario desactivado.' };
}

// ─── Reset Password Schemas & Actions ────────────────────────────────────────

const RequestResetSchema = z.object({
  email: z.string().email({ message: 'Correo electrónico inválido' }),
});

export type RequestResetState = {
  errors?: { email?: string[] };
  message?: string;
  success?: boolean;
  devResetLink?: string;
} | undefined;

export async function requestPasswordReset(
  _prevState: RequestResetState,
  formData: FormData
): Promise<RequestResetState> {
  const raw = {
    email: formData.get('email') as string,
  };

  const parsed = RequestResetSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { email } = parsed.data;

  // Buscar usuario en DB
  const result = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  const user = result[0];

  if (!user || !user.isActive) {
    // Retornamos un mensaje de éxito genérico para no dar pistas de qué correos existen (buena práctica de seguridad)
    return {
      success: true,
      message: 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña pronto.',
    };
  }

  // Generar token y expiración (1 hora)
  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

  // Eliminar tokens previos de este usuario para no acumular basura
  await db.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, user.id));

  // Insertar nuevo token
  await db.insert(passwordResetTokens).values({
    userId: user.id,
    token,
    expiresAt,
  });

  // Generar enlace
  const resetLink = `/login/reset-password?token=${token}`;

  // Imprimir enlace en consola del servidor
  console.log('--------------------------------------------------');
  console.log(`🔑 ENLACE DE RECUPERACIÓN PARA: ${email}`);
  console.log(`👉 http://localhost:3000${resetLink}`);
  console.log('--------------------------------------------------');

  const isDev = process.env.NODE_ENV !== 'production';
  return {
    success: true,
    message: isDev 
      ? '¡Solicitud recibida! Enlace de recuperación generado:' 
      : 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.',
    devResetLink: isDev ? resetLink : undefined,
  };
}

const ResetPasswordSchema = z
  .object({
    token: z.string().min(1, { message: 'Token de recuperación inválido' }),
    password: z
      .string()
      .min(8, { message: 'Mínimo 8 caracteres' })
      .regex(/[A-Za-z]/, { message: 'Debe contener al menos una letra' })
      .regex(/[0-9]/, { message: 'Debe contener al menos un número' })
      .regex(/[^A-Za-z0-9]/, { message: 'Debe contener al menos un carácter especial' }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export type ResetPasswordState = {
  errors?: {
    password?: string[];
    confirmPassword?: string[];
    token?: string[];
  };
  message?: string;
  success?: boolean;
} | undefined;

export async function resetPassword(
  _prevState: ResetPasswordState,
  formData: FormData
): Promise<ResetPasswordState> {
  const raw = {
    token: formData.get('token') as string,
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
  };

  const parsed = ResetPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { token, password } = parsed.data;

  // Buscar el token en DB
  const tokenResult = await db
    .select()
    .from(passwordResetTokens)
    .where(eq(passwordResetTokens.token, token))
    .limit(1);

  const resetToken = tokenResult[0];

  if (!resetToken) {
    return { message: 'El enlace de recuperación es inválido o ya ha sido utilizado.' };
  }

  // Verificar expiración
  if (new Date() > new Date(resetToken.expiresAt)) {
    // Eliminar token expirado
    await db.delete(passwordResetTokens).where(eq(passwordResetTokens.id, resetToken.id));
    return { message: 'El enlace de recuperación ha expirado. Por favor, solicita uno nuevo.' };
  }

  // Cifrar la nueva contraseña
  const passwordHash = await bcrypt.hash(password, 12);

  // Actualizar usuario
  await db
    .update(users)
    .set({ password: passwordHash, updatedAt: new Date() })
    .where(eq(users.id, resetToken.userId));

  // Eliminar el token usado
  await db.delete(passwordResetTokens).where(eq(passwordResetTokens.id, resetToken.id));

  return {
    success: true,
    message: 'Contraseña restablecida exitosamente. Redirigiendo al inicio de sesión...',
  };
}

// ─── Force Change Password Schemas & Actions ───────────────────────────────

const ForceChangePasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, { message: 'Mínimo 8 caracteres' })
      .regex(/[A-Za-z]/, { message: 'Debe contener al menos una letra' })
      .regex(/[0-9]/, { message: 'Debe contener al menos un número' })
      .regex(/[^A-Za-z0-9]/, { message: 'Debe contener al menos un carácter especial' }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export type ForceChangePasswordState = {
  errors?: {
    password?: string[];
    confirmPassword?: string[];
  };
  message?: string;
  success?: boolean;
} | undefined;

export async function forceChangePassword(
  _prevState: ForceChangePasswordState,
  formData: FormData
): Promise<ForceChangePasswordState> {
  const session = await getSessionUser();
  if (!session || !session.userId) {
    return { message: 'Sesión no iniciada o inválida.' };
  }

  const raw = {
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
  };

  const parsed = ForceChangePasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { password } = parsed.data;

  // Cifrar la nueva contraseña
  const passwordHash = await bcrypt.hash(password, 12);

  // Actualizar en DB
  await db
    .update(users)
    .set({
      password: passwordHash,
      requirePasswordChange: false,
      updatedAt: new Date(),
    })
    .where(eq(users.id, session.userId));

  // Actualizar sesión para que requirePasswordChange sea false
  await createSession(
    session.userId,
    session.companyId,
    session.role,
    session.name,
    session.email,
    false
  );

  // Redirigir al dashboard según rol
  if (session.role === 'system_admin') {
    redirect('/superadmin');
  } else {
    redirect('/admin');
  }
}


