
'use server';

import { randomUUID } from 'crypto';
import type { getStorage } from 'firebase-admin/storage';

// Infera o tipo Bucket a partir do tipo de retorno da função bucket() do serviço de Storage.
// Esta é a forma robusta e type-safe de obter o tipo sem depender de exportações diretas.
type Bucket = ReturnType<ReturnType<typeof getStorage>['bucket']>;

/**
 * Serviço de upload de arquivos PURO.
 * Não contém inicializações ou importações diretas do SDK Admin,
 * apenas a lógica de negócio. Recebe a instância do bucket como parâmetro.
 */
export async function uploadFileService(
  bucket: Bucket,
  fileBuffer: ArrayBuffer,
  fileName: string,
  contentType: string,
  path: string
): Promise<string> {
  const buffer = Buffer.from(fileBuffer);
  
  // Usamos um nome de arquivo único para evitar colisões
  const uniqueFileName = `${Date.now()}-${randomUUID()}-${fileName}`;
  const destinationPath = `${path}/${uniqueFileName}`;
  
  const file = bucket.file(destinationPath);

  await file.save(buffer, {
    metadata: {
      contentType: contentType,
    },
  });

  // Torna o arquivo público para que possa ser acessado pela URL
  await file.makePublic();

  console.log(`[StorageService] Arquivo ${uniqueFileName} enviado com sucesso para ${path}`);

  return file.publicUrl();
}
