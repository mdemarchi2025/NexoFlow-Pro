/**
 * CAMINHO: src/features/admin/services/admin-user.service.ts
 * FINALIDADE: Lógica de busca e alteração de status de usuários para o Admin.
 */

import { db } from "@/firebase/config";
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  updateDoc, 
  orderBy 
} from "firebase/firestore";

export const AdminUserService = {
  /**
   * Busca todos os usuários que estão aguardando aprovação.
   */
  async getPendingUsers() {
    const usersRef = collection(db, "users");
    const q = query(
      usersRef, 
      where("profileStatus", "==", "pending_approval"),
      orderBy("updatedAt", "desc")
    );

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  },

  /**
   * Aprova um usuário, mudando seu status para 'active'.
   */
  async approveUser(userId: string) {
    const userRef = doc(db, "users", userId);
    return await updateDoc(userRef, {
      profileStatus: 'active',
      approvedAt: new Date(),
    });
  },

  /**
   * Rejeita um usuário, podendo adicionar um motivo.
   */
  async rejectUser(userId: string, reason?: string) {
    const userRef = doc(db, "users", userId);
    return await updateDoc(userRef, {
      profileStatus: 'rejected',
      rejectionReason: reason || "Documentação inconsistente",
      rejectedAt: new Date(),
    });
  }
};