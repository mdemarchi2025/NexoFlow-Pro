/**
 * CAMINHO: src/features/auth/services/logout.service.ts
 * FINALIDADE: Centralizar a lógica de encerramento de sessão.
 */

import { auth } from "@/firebase/config";
import { signOut } from "firebase/auth";

export const logoutUser = async () => {
  try {
    // BLOCO: Encerramento de Sessão no Firebase
    await signOut(auth);
    
    // BLOCO: Limpeza de Cache (Opcional)
    // Se usar cookies ou localStorage manual, limpe-os aqui.
    
    window.location.href = "/login"; // Redirecionamento forçado para limpar estado do React
  } catch (error) {
    console.error("Erro ao deslogar:", error);
    throw new Error("Falha ao encerrar sessão.");
  }
};