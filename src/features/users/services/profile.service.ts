/**
 * CAMINHO: src/features/users/services/profile.service.ts
 * FINALIDADE: Gerenciar a persistência de dados do perfil e acionar o Motor de Regras.
 * REQUISITO: Este arquivo depende do RulesEngine (Passo 3) que criaremos a seguir.
 */

import { db } from "@/firebase/config";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { RulesEngine } from "@/features/admin/services/rules-engine.service";

export const ProfileService = {
  /**
   * Atualiza os dados do perfil e define o status baseado no tipo de usuário.
   */
  async updateProfile(userId: string, data: any, userType: 'admin' | 'driver' | 'passenger' | 'advertiser') {
    const userRef = doc(db, "users", userId);

    // 1. Preparamos o Payload. 
    // Por padrão, Motoristas e Anunciantes entram como 'pending_approval'
    // Passageiros e Admins entram como 'active'.
    const needsApproval = ['driver', 'advertiser'].includes(userType);
    
    const payload = {
      ...data,
      userType,
      profileStatus: needsApproval ? 'pending_approval' : 'active',
      updatedAt: serverTimestamp(),
    };

    try {
      // 2. Salvamos no Firestore
      await setDoc(userRef, payload, { merge: true });

      // 3. GATILHO: Chamamos o motor de regras para processar esse novo perfil.
      // Futuramente, o motor pode mudar o status para 'approved' automaticamente
      // se todas as condições do seu dashboard forem atendidas.
      await RulesEngine.process(userId, payload, 'user_registration');

      return { success: true, status: payload.profileStatus };
    } catch (error) {
      console.error("Erro no ProfileService:", error);
      throw error;
    }
  }
};