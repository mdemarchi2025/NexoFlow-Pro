'use server';

import { adminAuth, adminDb } from '@/firebase/server-config';
import { getServerUser } from '@/firebase/auth/server-utils';
import { generateReferralCode } from '@/services/user-service';
import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

/**
 * Verifica se o usuário logado tem permissão administrativa.
 */
async function checkAdminPermission(): Promise<boolean> {
    try {
        const user = await getServerUser();
        if (!user) return false; 

        if (user.role === 'admin') return true;

        const profileDoc = await adminDb.collection('users').doc(user.uid).get();
        const profileData = profileDoc.data();
        return profileData?.userType === 'admin' || profileData?.userType === 'collaborator';
    } catch (e) {
        console.error("[AdminAction] Erro na verificação de permissão:", e);
        return false;
    }
}

/**
 * Envia um e-mail de notificação ao usuário sobre a mudança de status do seu perfil.
 */
export async function notifyUserStatusUpdateAction(userId: string, newStatus: string): Promise<{ success: boolean }> {
    try {
        const userDoc = await adminDb.collection('users').doc(userId).get();
        const userData = userDoc.data();

        if (!userData || !userData.email) return { success: false };

        const statusLabels: Record<string, string> = {
            active: 'Ativado',
            rejected: 'Rejeitado',
            suspended: 'Suspenso',
            pending_approval: 'Em Análise'
        };

        const statusLabel = statusLabels[newStatus] || newStatus;

        if (resend) {
            await resend.emails.send({
                from: 'NexoFlow <comunicacao@openmidconnect.com.br>',
                to: userData.email,
                subject: `Atualização de Cadastro: Perfil ${statusLabel}`,
                text: `Olá ${userData.firstName},\n\nO status do seu cadastro na plataforma NexoFlow foi atualizado para: ${statusLabel}.\n\nFaça login para conferir as novidades.`,
            });
        }

        return { success: true };
    } catch (error) {
        console.error("[NotifyAction] Erro ao enviar e-mail:", error);
        return { success: false };
    }
}

export async function deleteUserAction(targetUserId: string): Promise<{ success: boolean; message?: string }> {
    const hasPermission = await checkAdminPermission();
    if (!hasPermission) return { success: false, message: "Permissão negada." };

    const adminUser = await getServerUser();
    if (adminUser?.uid === targetUserId) return { success: false, message: "Não pode excluir a si mesmo." };
    
    try {
        await adminAuth.deleteUser(targetUserId);
        await adminDb.collection('users').doc(targetUserId).delete();
        return { success: true, message: "Usuário removido." };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}

export async function generateUserReferralCodeAction(targetUserId: string): Promise<{ success: boolean; message?: string; code?: string }> {
    const hasPermission = await checkAdminPermission();
    if (!hasPermission) return { success: false, message: "Acesso negado." };

    try {
        const userDocRef = adminDb.collection('users').doc(targetUserId);
        const userDoc = await userDocRef.get();
        if (!userDoc.exists) return { success: false, message: "Usuário não encontrado." };

        const data = userDoc.data();
        if (data?.referralCode) return { success: true, code: data.referralCode };

        const newCode = await generateReferralCode();
        await userDocRef.update({ referralCode: newCode, updatedAt: new Date().toISOString() });
        return { success: true, message: "Código gerado!", code: newCode };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}
