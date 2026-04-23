/**
 * CAMINHO: src/features/advertiser/services/advertiser.service.ts
* FINALIDADE: Salvar dados do anunciante e definir status de aprovação.
 */
import { db } from "@/firebase/config";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

export const AdvertiserService = {
  async updateProfile(userId: string, data: any) {
    const userRef = doc(db, "users", userId);
    
    const payload = {
      ...data,
      userType: 'advertiser',
      profileStatus: 'pending_approval', // Regra: anunciante precisa de aprovação
      updatedAt: serverTimestamp(),
    };

    return await setDoc(userRef, payload, { merge: true });
  }
};