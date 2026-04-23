// Marca o módulo para execução no cliente.
'use client';

// Importa os tipos e funções necessários do SDK de Autenticação do Firebase.
import {
  Auth, // Importa o tipo Auth para anotação de tipo.
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';

/**
 * Inicia o processo de login anônimo de forma não-bloqueante.
 * @param authInstance A instância do serviço de autenticação do Firebase.
 */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRÍTICO: Chama a função diretamente sem `await`.
  // A execução do código continua imediatamente. A mudança no estado de autenticação
  // será capturada pelo listener `onAuthStateChanged` em outro lugar na aplicação (no FirebaseProvider).
  signInAnonymously(authInstance);
}

/**
 * Inicia o processo de cadastro com e-mail e senha de forma não-bloqueante.
 * @param authInstance A instância do serviço de autenticação do Firebase.
 * @param email O e-mail do usuário.
 * @param password A senha do usuário.
 */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): void {
  // CRÍTICO: Chama a função diretamente sem `await`.
  createUserWithEmailAndPassword(authInstance, email, password);
}

/**
 * Inicia o processo de login com e-mail e senha de forma não-bloqueante.
 * @param authInstance A instância do serviço de autenticação do Firebase.
 * @param email O e-mail do usuário.
 * @param password A senha do usuário.
 */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  // CRÍTICO: Chama a função diretamente sem `await`.
  signInWithEmailAndPassword(authInstance, email, password);
}
