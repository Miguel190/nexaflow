// src/lib/whatsapp/client.ts
import { BotResponsePayload } from '../chatbot/flowEngine';

const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN || 'VALOR_DE_EJEMPLO_TOKEN';
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID || 'VALOR_DE_EJEMPLO_PID';

/**
 * Espera X ms (simular escritura)
 */
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Cliente avanzado para Meta WhatsApp Cloud API.
 * Modifica el JSON Payload de envío basado en si el mensaje es de texto o interactivo (Botones).
 */
export async function sendWhatsAppMessage(toPhoneNumber: string, responseObj: BotResponsePayload) {
  const url = `https://graph.facebook.com/v17.0/${PHONE_NUMBER_ID}/messages`;

  // 1. Simular Delay de comportamiento humano
  if (responseObj.delayMs && responseObj.delayMs > 0) {
      console.log(`[WhatsApp API] Simulando 'Typing...' por ${responseObj.delayMs}ms para ${toPhoneNumber}`);
      await sleep(responseObj.delayMs);
  }

  // 2. Armar el payload dinámicamente
  let payload: any = {
    messaging_product: 'whatsapp',
    to: toPhoneNumber,
  };

  if (responseObj.type === 'buttons' && responseObj.buttons && responseObj.buttons.length > 0) {
      // Estructura oficial de Meta API para botones interactivos
      payload.type = 'interactive';
      payload.interactive = {
          type: 'button',
          body: {
              text: responseObj.text
          },
          action: {
              buttons: responseObj.buttons.slice(0, 3).map((btnText, i) => ({
                  type: 'reply',
                  reply: {
                      id: `btn_${i}`,
                      title: btnText.slice(0, 20) // Meta limita los titles a max 20 crts
                  }
              }))
          }
      };
      console.log(`[WhatsApp API Mock] Enviando POST (Tipo: Botones Interactivos) a ${url}`);

  } else {
      // Formato estándar de Texto normal
      payload.type = 'text';
      payload.text = { body: responseObj.text };
      console.log(`[WhatsApp API Mock] Enviando POST (Tipo: Texto Básico) a ${url}`);
  }

  console.log(`[Mensaje Destino: ${toPhoneNumber}]:\nPayload Generado ->`, JSON.stringify(payload, null, 2));

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    
    if (!response.ok) {
       console.error('[WhatsApp API] Error en respuesta de Meta:', data);
    }

    return data;
  } catch (error) {
    console.error('Error enviando mensaje WhatsApp Oficial', error);
    throw error;
  }
}
