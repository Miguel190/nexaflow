'use server';

import { db } from '@/lib/db';
import { contacts, messages, botSessions } from '@/lib/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { eq, and, desc } from 'drizzle-orm';

export async function getActiveChats() {
  const session = await verifySession();
  if (!session.companyId) return [];

  // Obtenemos los contactos que tienen mensajes en esta empresa
  const result = await db
    .select({
      id: contacts.id,
      phoneNumber: contacts.phoneNumber,
      name: contacts.name,
      updatedAt: contacts.updatedAt,
    })
    .from(contacts)
    .where(eq(contacts.companyId, session.companyId))
    .orderBy(desc(contacts.updatedAt));

  // Para cada contacto, buscamos el último mensaje y el estado de la sesión
  const chats = await Promise.all(result.map(async (contact) => {
    const lastMsg = await db
      .select()
      .from(messages)
      .where(eq(messages.contactId, contact.id))
      .orderBy(desc(messages.createdAt))
      .limit(1);

    const botSession = await db
      .select()
      .from(botSessions)
      .where(eq(botSessions.contactId, contact.id))
      .limit(1);

    return {
      id: contact.id,
      contactName: contact.name || contact.phoneNumber,
      lastMessage: lastMsg[0]?.content || 'Sin mensajes',
      time: lastMsg[0]?.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || '',
      unread: 0, // Implementar lógica de no leídos después
      status: botSession[0]?.currentNodeId ? 'active' : 'success', // Simplificación
    };
  }));

  return chats;
}

export async function getChatMessages(contactId: string) {
  const session = await verifySession();
  if (!session.companyId) return [];

  const result = await db
    .select()
    .from(messages)
    .where(and(eq(messages.contactId, contactId), eq(messages.companyId, session.companyId)))
    .orderBy(messages.createdAt);

  return result.map(m => ({
    id: m.id,
    sender: m.direction === 'inbound' ? 'user' : 'agent',
    text: m.content,
    timestamp: m.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  }));
}
