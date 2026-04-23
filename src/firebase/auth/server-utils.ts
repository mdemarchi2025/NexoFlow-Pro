// Garante que este módulo seja executado apenas no lado do servidor.
import 'server-only';
// Importa o utilitário de cookies do Next.js para ler cookies no servidor.
import { cookies } from 'next/headers';
// Importa a instância de autenticação do Firebase Admin SDK.
import { adminAuth } from '@/firebase/server-config';
// Importa o tipo do token decodificado para segurança de tipos.
import type { DecodedIdToken } from 'firebase-admin/auth';

/**
 * Obtém o usuário autenticado no lado do servidor.
 * Esta função verifica a presença de um cookie de sessão e o valida usando o Firebase Admin SDK.
 * É essencial para proteger rotas e buscar dados no servidor em nome do usuário.
 * @returns {Promise<DecodedIdToken | null>} O objeto do usuário decodificado se a sessão for válida, ou null caso contrário.
 */
export async function getServerUser(): Promise<DecodedIdToken | null> {
  // Acessa o armazenamento de cookies da requisição atual.
  const cookieStore = cookies();
  // Tenta obter o valor do cookie de sessão chamado 'session'.
  const sessionCookie = cookieStore.get('session')?.value;

  // Se não houver cookie, não há sessão ativa. Retorna null imediatamente.
  if (!sessionCookie) {
    return null;
  }

  try {
    // Usa o Admin SDK para verificar o cookie de sessão.
    // O segundo parâmetro `true` verifica se o token foi revogado.
    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie, true);
    // Se a verificação for bem-sucedida, retorna os dados decodificados do usuário.
    return decodedToken;
  } catch (error) {
    // Em caso de erro (cookie inválido, expirado, etc.), loga o erro no servidor.
    console.error("[getServerUser] Erro ao verificar cookie de sessão:", error);
    // Retorna null, indicando que a sessão não é válida.
    return null;
  }
}
