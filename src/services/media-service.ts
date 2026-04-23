// User Provedor. Ações de servidor para gerenciar mídias, como upload e exclusão.
'use server';

import { adminDb, adminStorage } from "@/firebase/server-config";
import { FieldValue } from 'firebase-admin/firestore';
import { getServerUser } from "@/firebase/auth/server-utils";

/**
 * Server Action para excluir um MediaItem de forma segura.
 * Verifica se a mídia está em uso e utiliza o caminho do arquivo (filePath)
 * armazenado no Firestore para a exclusão.
 *
 * @param mediaId O ID da mídia a ser excluída.
 * @param advertiserId O ID do anunciante proprietário da mídia.
 * @returns Um objeto indicando sucesso ou falha com uma mensagem.
 */
export async function deleteMediaItemAction(mediaId: string, advertiserId: string): Promise<{ success: boolean; message?: string }> {
    const user = await getServerUser();

    // Embora a página de teste use auth anônimo, a regra de segurança no futuro pode ser mais estrita.
    // Manter a verificação de usuário é uma boa prática.
    if (!user) {
        return { success: false, message: "Usuário não autenticado." };
    }
    
    console.log(`[deleteMedia] Usuário ${user.uid} tentando excluir a mídia ${mediaId} do anunciante ${advertiserId}`);

    try {
        // 1. Verificação de Uso: Checa se a mídia está vinculada a alguma campanha.
        const campaignsRef = adminDb.collection('campaigns');
        const querySnapshot = await campaignsRef.where('mediaId', '==', mediaId).limit(1).get();

        if (!querySnapshot.empty) {
            const campaignDoc = querySnapshot.docs[0];
            const campaignName = campaignDoc.data().name || `ID: ${campaignDoc.id}`;
            const message = `Não é possível excluir. Esta mídia está em uso pela campanha: "${campaignName}".`;
            console.warn(`[deleteMedia] Bloqueio: Tentativa de excluir mídia ${mediaId} em uso pela campanha ${campaignDoc.id}`);
            return { success: false, message };
        }

        // 2. Obter dados da mídia para obter o caminho do arquivo (filePath).
        const mediaDocRef = adminDb.collection(`users/${advertiserId}/media`).doc(mediaId);
        const mediaDoc = await mediaDocRef.get();

        if (!mediaDoc.exists) {
            return { success: false, message: "Mídia não encontrada no banco de dados." };
        }
        
        const mediaData = mediaDoc.data();
        const filePath = mediaData?.path;

        const batch = adminDb.batch();

        // 3. Excluir o arquivo do Cloud Storage se o caminho existir.
        if (filePath) {
            const fileRef = adminStorage.bucket().file(filePath);
            try {
                await fileRef.delete();
                console.log(`[deleteMedia] Arquivo ${filePath} excluído do Cloud Storage.`);
            } catch (storageError: any) {
                // Se o arquivo não for encontrado no Storage, apenas logamos o aviso mas continuamos
                // para remover a referência quebrada do Firestore.
                if (storageError.code === 404) {
                    console.warn(`[deleteMedia] Arquivo ${filePath} não encontrado no Storage, mas a referência no DB será removida.`);
                } else {
                    throw storageError; // Lança outros erros de storage que são mais críticos.
                }
            }
        } else {
             console.warn(`[deleteMedia] filePath não encontrado para a mídia ${mediaId}. Removendo apenas a referência do Firestore.`);
        }

        // 4. Deletar o documento no Firestore
        batch.delete(mediaDocRef);

        await batch.commit();

        console.log(`[deleteMedia] Sucesso: Mídia ${mediaId} excluída pelo usuário ${user.uid}.`);
        return { success: true };

    } catch (error: any) {
        console.error("[deleteMediaItemAction] Erro no servidor:", error);
        return { success: false, message: "Ocorreu um erro no servidor ao tentar excluir a mídia." };
    }
}
