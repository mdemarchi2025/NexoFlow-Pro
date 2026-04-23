// Marca o módulo para ser executado no cliente.
'use client';
    
// Importa os tipos e funções de escrita do Firestore.
import {
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  CollectionReference,
  DocumentReference,
  SetOptions,
} from 'firebase/firestore';
// Importa o emissor de eventos e o erro customizado para tratamento de falhas.
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * Inicia uma operação `setDoc` para um documento.
 * Não aguarda (await) a conclusão da operação de escrita.
 * Em vez disso, anexa um `.catch()` para tratar erros de permissão de forma assíncrona.
 * @param docRef A referência do documento a ser escrito.
 * @param data Os dados a serem salvos.
 * @param options Opções de `setDoc` (ex: { merge: true }).
 */
export function setDocumentNonBlocking(docRef: DocumentReference, data: any, options: SetOptions) {
  setDoc(docRef, data, options).catch(error => {
    // Se a escrita falhar, cria um erro contextual...
    const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: 'write', // ou 'create'/'update' dependendo das `options`
        requestResourceData: data,
    });
    // ...e o emite globalmente para ser capturado pelo `FirebaseErrorListener`.
    errorEmitter.emit('permission-error', permissionError);
  });
  // A execução do código que chamou esta função continua imediatamente.
}

/**
 * Inicia uma operação `addDoc` para uma coleção.
 * Não aguarda a conclusão da operação de escrita.
 * @param colRef A referência da coleção onde o documento será adicionado.
 * @param data Os dados do novo documento.
 * @returns A Promessa da nova referência de documento, que geralmente não é aguardada pelo chamador.
 */
export function addDocumentNonBlocking(colRef: CollectionReference, data: any) {
  const promise = addDoc(colRef, data)
    .catch(error => {
      // Tratamento de erro semelhante ao `setDoc`.
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data,
        })
      );
    });
  return promise;
}

/**
 * Inicia uma operação `updateDoc` para um documento.
 * Não aguarda a conclusão da operação.
 * @param docRef A referência do documento a ser atualizado.
 * @param data Os campos a serem atualizados.
 */
export function updateDocumentNonBlocking(docRef: DocumentReference, data: any) {
  updateDoc(docRef, data)
    .catch(error => {
      // Tratamento de erro semelhante.
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data,
        })
      );
    });
}

/**
 * Inicia uma operação `deleteDoc` para um documento.
 * Não aguarda a conclusão da operação.
 * @param docRef A referência do documento a ser deletado.
 */
export function deleteDocumentNonBlocking(docRef: DocumentReference) {
  deleteDoc(docRef)
    .catch(error => {
      // Tratamento de erro semelhante.
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        })
      );
    });
}
