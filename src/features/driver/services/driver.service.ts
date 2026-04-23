/**
* FINALIDADE: Serviço unificado para atualização de perfis com regras de negócio.
 */
import { db } from "@/firebase/config";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

export const ProfileService = {
  async updateWithApproval(userId: string, data: any, userType: 'driver' | 'advertiser') {
    const userRef = doc(db, "users", userId);
    
    const payload = {
      ...data,
      userType,
      // REGRA: Tanto motorista quanto anunciante entram como pendentes
      profileStatus: 'pending_approval', 
      updatedAt: serverTimestamp(),
    };

    return await setDoc(userRef, payload, { merge: true });
  }
};