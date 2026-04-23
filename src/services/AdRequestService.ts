'use server';

import { adminDb } from '@/firebase/server-config';
import { getCachedAd } from './GeoCacheService';
import { Campaign } from '@/types/campaign';

// Este é o "contrato" final que define a estrutura de um anúncio veiculável.
interface AdContract {
  id: string;
  type: 'video' | 'banner';
  url: string;
  duration_seconds: number;
}


/**
 * Busca por uma campanha ativa no Firestore.
 * Esta função é executada no servidor.
 */
async function getActiveCampaign(): Promise<Campaign | null> {
    console.log('[AdRequest] Buscando campanha ativa no Firestore...');
    const campaignsRef = adminDb.collection('campaigns');
    const now = new Date().toISOString();

    // Query para buscar uma campanha ativa, dentro do período de veiculação.
    const querySnapshot = await campaignsRef
        .where('status', '==', 'active')
        // .where('startDate', '<=', now) // Descomente para filtrar por data de início
        // .where('endDate', '>=', now)   // Descomente para filtrar por data de término
        .limit(1)
        .get();

    if (querySnapshot.empty) {
        console.log('[AdRequest] Nenhuma campanha online ativa encontrada.');
        return null;
    }

    const campaignDoc = querySnapshot.docs[0];
    console.log(`[AdRequest] Campanha ativa encontrada: ${campaignDoc.id}`);
    return { id: campaignDoc.id, ...campaignDoc.data() } as Campaign;
}


/**
 * Função principal para requisitar um anúncio.
 * 1. Tenta buscar uma campanha ativa no Firestore (ONLINE).
 * 2. Se não encontrar, busca um anúncio no cache local (OFFLINE).
 * Garante que o objeto retornado sempre siga a interface AdContract.
 * @returns Um objeto de contrato de anúncio ou null.
 */
export const requestAd = async (): Promise<AdContract | null> => {
    try {
        const activeCampaign = await getActiveCampaign();

        if (activeCampaign && activeCampaign.mediaUrl) {
            console.log("[RequestAd] Sucesso. Veiculação ONLINE.");
            // Garante que o objeto retornado corresponda ao AdContract.
            const ad: AdContract = {
                id: activeCampaign.id,
                type: activeCampaign.mediaType === 'image' ? 'banner' : 'video',
                url: activeCampaign.mediaUrl,
                duration_seconds: activeCampaign.duration || 15,
            };
            return ad;
        }
    } catch (error) {
        console.error("[AdRequest] Erro ao buscar campanha no Firestore:", error);
        // Em caso de erro no DB, prossegue para o cache.
    }

    // Fallback: Se nenhuma campanha online foi encontrada ou houve erro, usa o cache.
    console.log('[AdRequest] Nenhuma campanha online válida. Acionando Cache Local.');
    const cachedAd = await getCachedAd();
    if (cachedAd) {
        console.log("[RequestAd] Sucesso: Veiculação OFFLINE (Melhor Palpite).");
        // Mapeia o objeto do cache para o AdContract para garantir consistência.
        const ad: AdContract = {
            id: cachedAd.id,
            type: cachedAd.type,
            url: cachedAd.url,
            duration_seconds: cachedAd.duration_seconds,
        };
        return ad;
    }

    console.log("[RequestAd] Falha TOTAL: Nenhum anúncio disponível (Online ou Offline).");
    return null;
};
