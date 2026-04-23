// User Provedor. Server Action para buscar os dados de precificação do Firestore.
'use server';

import { adminDb } from '@/firebase/server-config';
import { z } from 'zod';

// Schema Zod para validar a estrutura dos dados de precificação recuperados do Firestore.
// Garante que os dados estejam no formato esperado e com os tipos corretos.
// Campos opcionais foram adicionados para maior flexibilidade.
const campaignPricingSchema = z.object({
  cpmBase: z.coerce.number().min(0),
  segmentationMultipliers: z.object({
    radius: z.coerce.number().min(0),
    polygon: z.coerce.number().min(0),
    adminArea: z.coerce.number().min(0),
  }),
  priorityMultipliers: z.object({
    normal: z.coerce.number().min(0),
    optimized: z.coerce.number().min(0),
    scalable: z.coerce.number().min(0),
  }),
  reachProjection: z.object({
      impressionsPerDollar: z.coerce.number().min(0),
  }),
  voucherSettings: z.object({
      baseCost: z.coerce.number().min(0),
  }).optional().nullable(),
  qrCodeSettings: z.object({
      baseCost: z.coerce.number().min(0),
  }).optional().nullable(),
  durationSettings: z.object({
      costPerSecondMultiplier: z.coerce.number().min(0),
  }).optional().nullable(),
});

// Exporta o tipo inferido do schema Zod para uso no frontend.
export type CampaignPricingData = z.infer<typeof campaignPricingSchema>;

/**
 * Server Action para buscar as regras de precificação globais do Firestore.
 * 
 * Esta função é executada exclusivamente no servidor. Ela acessa o documento
 * `pricing` na coleção `campaign_settings` usando o Firebase Admin SDK,
 * valida os dados com Zod e os retorna.
 * 
 * @returns {Promise<CampaignPricingData | null>} Os dados de precificação validados ou null em caso de erro.
 */
export async function getPricingData(): Promise<CampaignPricingData | null> {
    try {
        const pricingDocRef = adminDb.doc("campaign_settings/pricing");
        const docSnap = await pricingDocRef.get();

        if (docSnap.exists) {
            const data = docSnap.data();
            // Valida os dados do Firestore contra o schema Zod.
            const validationResult = campaignPricingSchema.safeParse(data);
            
            if (validationResult.success) {
                console.log("[getPricingData] Sucesso: Dados de precificação carregados e validados.");
                return validationResult.data;
            } else {
                // Se a validação falhar, loga o erro e retorna null.
                console.error("[getPricingData] Falha na validação Zod:", validationResult.error.issues);
                return null;
            }
        } else {
            // Se o documento não for encontrado, loga um aviso.
            console.warn("[getPricingData] Documento de precificação não encontrado em 'campaign_settings/pricing'.");
            return null;
        }
    } catch (error) {
        // Se houver um erro ao acessar o Firestore, loga e retorna null.
        console.error("[getPricingData] Erro Crítico ao buscar dados do Firestore:", error);
        return null;
    }
}
