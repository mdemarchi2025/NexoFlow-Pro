/**
 * CAMINHO: src/features/users/services/storage.service.ts
 * FINALIDADE: Centralizar uploads para o Firebase Storage.
 * UTILIZAÇÃO: Perfil de Motorista, Anunciante e Passageiro.
 */

import { storage } from "@/firebase/config";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

/**
 * Faz o upload de um arquivo e retorna a URL pública.
 * @param userId ID do proprietário do arquivo
 * @param file Objeto File do navegador
 * @param folder Pasta destino (ex: 'avatars' ou 'documents')
 */
export const uploadUserFile = async (
  userId: string, 
  file: File, 
  folder: 'avatars' | 'documents' = 'avatars'
): Promise<string> => {
  
  // Criamos um nome único para o arquivo usando timestamp para evitar cache do navegador
  const fileExtension = file.name.split('.').pop();
  const fileName = `${folder === 'avatars' ? 'profile' : Date.now()}.${fileExtension}`;
  
  // Referência: users/ID_DO_USUARIO/NOME_DA_PASTA/arquivo.jpg
  const storageRef = ref(storage, `users/${userId}/${folder}/${fileName}`);

  try {
    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type,
    });

    // Retorna a URL para salvarmos no Firestore (Passo 2)
    return await getDownloadURL(snapshot.ref);
  } catch (error) {
    console.error("Erro no Storage Service:", error);
    throw new Error("Falha ao processar o upload do arquivo.");
  }
};