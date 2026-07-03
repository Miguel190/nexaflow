import { db } from '../db';
import { botSessions, flows } from '../db/schema';
import { eq, and } from 'drizzle-orm';

export type MessageType = 'text' | 'buttons';

export interface FlowNode {
  id: number;
  trigger: string;
  response: string;
  messageType: MessageType;
  buttons?: string[];
  delayMs: number;
  saveVariable?: string;
  nextNodeId: number | null;
}

export interface BotResponsePayload {
  text: string;
  type: MessageType;
  buttons?: string[];
  delayMs: number;
}

/**
 * Procesa un mensaje entrante usando persistencia en DB
 */
export async function processIncomingMessage(
  contactId: string, 
  companyId: string, 
  incomingText: string
): Promise<BotResponsePayload | null> {
  
  // 1. Obtener o crear sesión en DB
  let sessionResult = await db
    .select()
    .from(botSessions)
    .where(eq(botSessions.contactId, contactId))
    .limit(1);

  let session = sessionResult[0];
  if (!session) {
    const newSession = await db.insert(botSessions).values({
      contactId,
      currentNodeId: '1',
      variables: JSON.stringify({}),
    }).returning();
    session = newSession[0];
  }

  const variables = JSON.parse(session.variables || '{}');

  // 2. Obtener Flujo Activo de la Empresa
  const flowResult = await db
    .select()
    .from(flows)
    .where(and(eq(flows.companyId, companyId), eq(flows.isActive, true)))
    .limit(1);

  if (flowResult.length === 0) {
    return {
      text: "Lo siento, no hay flujos activos configurados para esta empresa.",
      type: 'text',
      delayMs: 1000
    };
  }

  const nodes: FlowNode[] = JSON.parse(flowResult[0].nodes);
  const textNormalized = incomingText.toLowerCase().trim();
  
  // 3. Lógica de Navegación de Nodos
  // Buscar nodo por trigger (si estamos en un nodo específico, priorizamos su trigger vacío si espera respuesta)
  let matchedNode = nodes.find(n => n.id.toString() === session.currentNodeId && n.trigger === '');
  
  if (!matchedNode) {
     matchedNode = nodes.find(n => n.trigger !== '' && textNormalized.includes(n.trigger.toLowerCase()));
  }

  // Fallback a Inicio si envía 'hola'
  if (!matchedNode && textNormalized.includes('hola')) {
     matchedNode = nodes.find(n => n.id === 1);
  }

  if (matchedNode) {
    // Guardar variable si aplica
    if (matchedNode.saveVariable) {
        variables[matchedNode.saveVariable] = incomingText;
    }

    // Actualizar sesión en DB
    await db.update(botSessions)
      .set({
        currentNodeId: matchedNode.nextNodeId?.toString() || null,
        variables: JSON.stringify(variables),
        updatedAt: new Date()
      })
      .where(eq(botSessions.id, session.id));

    return {
        text: matchedNode.response,
        type: matchedNode.messageType,
        buttons: matchedNode.buttons,
        delayMs: matchedNode.delayMs
    };
  }

  // Fallback si no entiende
  return {
      text: "No estoy seguro de cómo ayudarte con eso. Escribe 'hola' para ver las opciones principales.",
      type: 'text',
      delayMs: 1500
  };
}
