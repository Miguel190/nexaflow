import { pgTable, text, boolean, timestamp, uuid, integer } from 'drizzle-orm/pg-core';

export const companies = pgTable('companies', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  whatsappPhoneNumberId: text('whatsapp_phone_number_id').unique(),
  maxUsers: integer('max_users').notNull().default(10),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  companyId: uuid('company_id').references(() => companies.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role').notNull().default('agent'), // 'system_admin' | 'admin' | 'supervisor' | 'agent'
  isActive: boolean('is_active').notNull().default(true),
  requirePasswordChange: boolean('require_password_change').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const passwordResetTokens = pgTable('password_reset_tokens', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// --- NUEVAS TABLAS PARA PRODUCCIÓN ---

export const flows = pgTable('flows', {
  id: uuid('id').primaryKey().defaultRandom(),
  companyId: uuid('company_id').references(() => companies.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  nodes: text('nodes').notNull(), // Almacenado como JSON string
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const contacts = pgTable('contacts', {
  id: uuid('id').primaryKey().defaultRandom(),
  companyId: uuid('company_id').references(() => companies.id, { onDelete: 'cascade' }),
  phoneNumber: text('phone_number').notNull(),
  name: text('name'),
  variables: text('variables'), // JSON string para leads
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const messages = pgTable('messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  companyId: uuid('company_id').references(() => companies.id, { onDelete: 'cascade' }),
  contactId: uuid('contact_id').references(() => contacts.id, { onDelete: 'cascade' }),
  direction: text('direction').notNull(), // 'inbound' | 'outbound'
  content: text('content').notNull(),
  messageType: text('message_type').notNull().default('text'), // 'text' | 'buttons'
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const botSessions = pgTable('bot_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  contactId: uuid('contact_id').references(() => contacts.id, { onDelete: 'cascade' }).unique(),
  currentNodeId: text('current_node_id'),
  variables: text('variables'), // JSON string con datos temporales del flujo
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// --- TIPOS ---

export type Company = typeof companies.$inferSelect;
export type User = typeof users.$inferSelect;
export type Flow = typeof flows.$inferSelect;
export type Contact = typeof contacts.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type BotSession = typeof botSessions.$inferSelect;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

export type UserRole = 'system_admin' | 'admin' | 'supervisor' | 'agent';

