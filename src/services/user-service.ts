
'use server';

import { adminAuth, adminDb } from "@/firebase/server-config";
import { FieldValue } from 'firebase-admin/firestore';
import { v4 as uuidv4 } from 'uuid';
import { startOfDay, endOfDay } from 'date-fns';
import { cookies } from 'next/headers';

export async function generateReferralCode(): Promise<string> {
    const chars = 'ABCDEFGHIJKLMNPQRSTUVWXYZ123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

export async function grantDailyLoginPoint(uid: string): Promise<{ success: boolean; message: string }> {
    if (!uid) {
        return { success: false, message: "UID do usuário não fornecido." };
    }

    try {
        const today = new Date();
        const startOfToday = startOfDay(today);
        const endOfToday = endOfDay(today);

        const premiosRef = adminDb.collection('Premios');
        
        const dailyLoginQuery = await premiosRef
            .where('UID', '==', uid)
            .where('descricao', '==', 'Bônus de Login Diário')
            .where('createdAt', '>=', startOfToday)
            .where('createdAt', '<=', endOfToday)
            .limit(1)
            .get();

        if (!dailyLoginQuery.empty) {
            return { success: true, message: 'Bônus de login diário já concedido hoje.' };
        }
        
        const bonusId = uuidv4();
        const bonusDocRef = premiosRef.doc(bonusId);

        await bonusDocRef.set({
            id: bonusId,
            UID: uid,
            pontos: 1,
            descricao: 'Bônus de Login Diário',
            status: 'Creditado',
            createdAt: FieldValue.serverTimestamp(),
        });
        
        return { success: true, message: 'Bônus de login diário concedido com sucesso.' };
    } catch (error: any) {
        console.error("[grantDailyLoginPoint] Erro ao conceder bônus de login diário:", error);
        return { success: false, message: error.message };
    }
}

export async function processReferralCreditOnLogin(indicatedUserId: string) {
    console.log(`[Referral] Iniciando processamento para o usuário indicado: ${indicatedUserId}`);
    try {
        const userDocRef = adminDb.collection('users').doc(indicatedUserId);
        const userDoc = await userDocRef.get();
        
        if (!userDoc.exists) {
            console.log(`[Referral] Usuário ${indicatedUserId} não encontrado.`);
            return;
        }

        const userData = userDoc.data();
        if (!userData || userData.referralCredited === true) {
            return;
        }
        
        const referredBy = userData.referredBy;
        if (!referredBy) {
            await userDocRef.update({ referralCredited: true });
            return;
        }
        
        // SEGURANÇA: Impede auto-indicação
        if (userData.referralCode === referredBy) {
            console.warn(`[Referral] Auto-indicação detectada para ${indicatedUserId}. Ignorando.`);
            await userDocRef.update({ referralCredited: true });
            return;
        }

        const usersRef = adminDb.collection('users');
        const referrerQuery = await usersRef.where('referralCode', '==', referredBy).limit(1).get();

        if (referrerQuery.empty) {
             console.warn(`[Referral] Código ${referredBy} não encontrado.`);
             return;
        }
        
        const referrerDoc = referrerQuery.docs[0];
        const referrerId = referrerDoc.id;

        await adminDb.runTransaction(async (transaction) => {
            const referrerRef = adminDb.collection('users').doc(referrerId);
            const indicatedUserRef = userDocRef; 

            const bonusPoints = userData.userType === 'driver' ? 200 : 100;
            const bonusDescription = userData.userType === 'driver' 
                ? `Bônus por indicação de Motorista: ${userData.firstName}`
                : `Bônus por indicação de Passageiro: ${userData.firstName}`;

            const premioId = uuidv4();
            const premioDocRef = adminDb.collection('Premios').doc(premioId);
            transaction.set(premioDocRef, {
                id: premioId,
                UID: referrerId,
                pontos: bonusPoints,
                descricao: bonusDescription,
                status: 'Creditado',
                createdAt: FieldValue.serverTimestamp()
            });

            transaction.update(referrerRef, {
                referralsCount: FieldValue.increment(1)
            });

            transaction.update(indicatedUserRef, {
                referralCredited: true
            });
        });

        console.log(`[Referral] SUCESSO: Crédito de ${referrerId} por ${indicatedUserId}.`);

    } catch (error) {
        console.error(`[Referral] ERRO CRÍTICO para ${indicatedUserId}:`, error);
    }
}

export async function revokeSession() {
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  cookieStore.delete('session');
  if (sessionCookie) {
    try {
      const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);
      await adminAuth.revokeRefreshTokens(decodedClaims.sub);
    } catch (error) {
      console.error("Erro ao revogar tokens:", error);
    }
  }
}
