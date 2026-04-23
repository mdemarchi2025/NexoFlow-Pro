
'use server';

import { adminDb } from '@/firebase/server-config';
import { getServerUser } from '@/firebase/auth/server-utils';
import { Resend } from 'resend';

// Inicializa o cliente da Resend apenas se a chave estiver presente
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

interface SendEmailData {
  subject: string;
  message: string;
  targetUids: string[];
  sendToAll: boolean;
}

/**
 * Server Action para envio de e-mails em massa utilizando a API do Resend.
 */
export async function sendEmailAction(data: SendEmailData): Promise<{ success: boolean; message: string; count?: number }> {
    try {
        const admin = await getServerUser();
        
        if (!admin) return { success: false, message: 'Sessão administrativa não identificada.' };
        
        const adminDoc = await adminDb.collection('users').doc(admin.uid).get();
        const profile = adminDoc.data();
        
        if (admin.role !== 'admin' && profile?.userType !== 'admin') {
            return { success: false, message: 'Acesso negado. Apenas administradores podem enviar comunicações.' };
        }

        let recipientEmails: string[] = [];

        if (data.sendToAll) {
            const usersSnap = await adminDb.collection('users').get();
            usersSnap.forEach(doc => {
                const userData = doc.data();
                if (userData.email) recipientEmails.push(userData.email);
            });
        } else {
            for (const uid of data.targetUids) {
                const userDoc = await adminDb.collection('users').doc(uid).get();
                if (userDoc.exists) {
                    const email = userDoc.data()?.email;
                    if (email) recipientEmails.push(email);
                }
            }
        }

        if (recipientEmails.length === 0) {
            return { success: false, message: 'Nenhum destinatário válido encontrado.' };
        }

        // INTEGRAÇÃO REAL COM A API
        if (resend) {
            console.log(`[EmailBlast] Enviando via API Resend para ${recipientEmails.length} usuários.`);
            
            // A Resend permite enviar para múltiplos destinatários via array (limites dependem do plano)
            const { error } = await resend.emails.send({
                from: 'NexoFlow <comunicacao@openmidconnect.com.br>',
                to: recipientEmails,
                subject: data.subject,
                text: data.message,
                // html: `<p>${data.message.replace(/\n/g, '<br>')}</p>`, // Exemplo de suporte HTML
            });

            if (error) {
                console.error("[Resend Error]:", error);
                return { success: false, message: `Erro na API de E-mail: ${error.message}` };
            }
        } else {
            // MODO SIMULAÇÃO (Se a chave RESEND_API_KEY não estiver configurada)
            console.warn("[EmailBlast] RESEND_API_KEY ausente. Modo Simulação ativado.");
            console.log(`[Simulação] Enviando para: ${recipientEmails.join(', ')}`);
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        return { 
            success: true, 
            message: `Comunicação processada para ${recipientEmails.length} destinatário(s).`,
            count: recipientEmails.length 
        };

    } catch (error: any) {
        console.error("[EmailAction] Falha crítica:", error);
        return { success: false, message: `Erro interno no servidor: ${error.message}` };
    }
}
