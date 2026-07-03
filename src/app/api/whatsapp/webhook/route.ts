import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { companies, contacts, messages as messagesTable } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { processIncomingMessage } from '@/lib/chatbot/flowEngine';
import { sendWhatsAppMessage } from '@/lib/whatsapp/client';

const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'tu_token_seguro_123';

/**
 * GET Method: Verificación de Webhook
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  } else {
    return new NextResponse('Error de verificación', { status: 403 });
  }
}

/**
 * POST Method: Recepción de Mensajes
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.object === 'whatsapp_business_account') {
      const entry = body.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;
      const metadata = value?.metadata;
      const whatsappMessages = value?.messages;

      if (whatsappMessages && whatsappMessages.length > 0 && metadata) {
        const incomingMsg = whatsappMessages[0];
        const senderPhone = incomingMsg.from;
        const phoneNumberId = metadata.phone_number_id;

        // 1. Identificar Empresa (Tenant)
        const companyResult = await db
          .select()
          .from(companies)
          .where(eq(companies.whatsappPhoneNumberId, phoneNumberId))
          .limit(1);

        if (companyResult.length === 0) {
          console.error(`[Webhook] Empresa no encontrada para PhoneID: ${phoneNumberId}`);
          return new NextResponse('Company not found', { status: 200 }); // Retornar 200 para que Meta no reintente
        }

        const companyId = companyResult[0].id;

        // 2. Upsert Contacto
        let contact = (await db
          .select()
          .from(contacts)
          .where(and(eq(contacts.companyId, companyId), eq(contacts.phoneNumber, senderPhone)))
          .limit(1))[0];

        if (!contact) {
          const newContact = await db.insert(contacts).values({
            companyId,
            phoneNumber: senderPhone,
            name: value?.contacts?.[0]?.profile?.name || 'Cliente WhatsApp',
          }).returning();
          contact = newContact[0];
        }

        // 3. Extraer Texto
        let incomingText = '';
        if (incomingMsg.type === 'text') {
          incomingText = incomingMsg.text.body;
        } else if (incomingMsg.type === 'interactive') {
          incomingText = incomingMsg.interactive?.button_reply?.title || incomingMsg.interactive?.list_reply?.title || '';
        }

        if (incomingText) {
          // 4. Guardar Mensaje Entrante
          await db.insert(messagesTable).values({
            companyId,
            contactId: contact.id,
            direction: 'inbound',
            content: incomingText,
            messageType: incomingMsg.type === 'interactive' ? 'buttons' : 'text',
          });

          // 5. Procesar con Motor de Flujos (Ahora persistente)
          const botResponse = await processIncomingMessage(contact.id, companyId, incomingText);

          if (botResponse) {
            // 6. Enviar Respuesta
            await sendWhatsAppMessage(senderPhone, botResponse);

            // 7. Guardar Mensaje Saliente
            await db.insert(messagesTable).values({
              companyId,
              contactId: contact.id,
              direction: 'outbound',
              content: botResponse.text,
              messageType: botResponse.type,
            });
          }
        }
      }

      return new NextResponse('EVENT_RECEIVED', { status: 200 });
    }
    return new NextResponse('Not Found', { status: 404 });
  } catch (error) {
    console.error('[Webhook Error]:', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
