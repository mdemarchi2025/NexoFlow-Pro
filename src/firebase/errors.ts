// Marca este módulo para ser executado no lado do cliente.
'use client';
// Importa o `getAuth` para obter a instância de autenticação e o tipo `User` para tipagem.
import { getAuth, type User } from 'firebase/auth';

// Define o contexto de uma operação do Firestore que pode falhar devido a regras de segurança.
type SecurityRuleContext = {
  path: string; // O caminho do documento ou coleção (ex: "users/userId").
  operation: 'get' | 'list' | 'create' | 'update' | 'delete' | 'write'; // O tipo de operação.
  requestResourceData?: any; // Os dados que estavam sendo enviados (para create/update).
};

// Interface que espelha a estrutura do objeto `request.auth.token` nas regras de segurança.
interface FirebaseAuthToken {
  name: string | null;
  email: string | null;
  email_verified: boolean;
  phone_number: string | null;
  sub: string; // Subject, que é o UID do usuário.
  firebase: {
    identities: Record<string, string[]>;
    sign_in_provider: string;
    tenant: string | null;
  };
}

// Interface que espelha a estrutura do objeto `request.auth` nas regras de segurança.
interface FirebaseAuthObject {
  uid: string;
  token: FirebaseAuthToken;
}

// Interface que espelha a estrutura completa do objeto `request` nas regras de segurança.
interface SecurityRuleRequest {
  auth: FirebaseAuthObject | null; // Informações de autenticação.
  method: string; // O método da operação (get, list, etc.).
  path: string; // O caminho completo do recurso no banco de dados.
  resource?: {
    data: any; // Os dados sendo escritos/atualizados.
  };
}

/**
 * Constrói um objeto `auth` compatível com as regras de segurança a partir do objeto `User` do Firebase.
 * Isso permite simular o `request.auth` para fornecer um erro contextual.
 * @param currentUser O usuário autenticado do Firebase.
 * @returns Um objeto que espelha `request.auth`, ou `null` se não houver usuário.
 */
function buildAuthObject(currentUser: User | null): FirebaseAuthObject | null {
  if (!currentUser) {
    return null;
  }

  // Mapeia as propriedades do objeto `User` para a estrutura `FirebaseAuthToken`.
  const token: FirebaseAuthToken = {
    name: currentUser.displayName,
    email: currentUser.email,
    email_verified: currentUser.emailVerified,
    phone_number: currentUser.phoneNumber,
    sub: currentUser.uid,
    firebase: {
      identities: currentUser.providerData.reduce((acc, p) => {
        if (p.providerId) {
          acc[p.providerId] = [p.uid];
        }
        return acc;
      }, {} as Record<string, string[]>),
      sign_in_provider: currentUser.providerData[0]?.providerId || 'custom',
      tenant: currentUser.tenantId,
    },
  };

  return {
    uid: currentUser.uid,
    token: token,
  };
}

/**
 * Constrói o objeto de requisição simulado completo para a mensagem de erro.
 * Tenta obter o usuário autenticado de forma segura.
 * @param context O contexto da operação do Firestore que falhou.
 * @returns Um objeto de requisição estruturado.
 */
function buildRequestObject(context: SecurityRuleContext): SecurityRuleRequest {
  let authObject: FirebaseAuthObject | null = null;
  try {
    // Tenta obter a instância do Auth e o usuário atual de forma segura.
    const firebaseAuth = getAuth();
    const currentUser = firebaseAuth.currentUser;
    if (currentUser) {
      authObject = buildAuthObject(currentUser);
    }
  } catch {
    // Captura erros caso o app Firebase ainda não esteja inicializado.
    // Nesse caso, o objeto de requisição será enviado sem informações de `auth`.
  }

  return {
    auth: authObject,
    method: context.operation,
    path: `/databases/(default)/documents/${context.path}`, // Formata o caminho completo.
    resource: context.requestResourceData ? { data: context.requestResourceData } : undefined,
  };
}

/**
 * Constrói a mensagem de erro final formatada para o LLM.
 * @param requestObject O objeto de requisição simulado.
 * @returns Uma string contendo a mensagem de erro e a carga útil JSON.
 */
function buildErrorMessage(requestObject: SecurityRuleRequest): string {
  return `Missing or insufficient permissions: The following request was denied by Firestore Security Rules:
${JSON.stringify(requestObject, null, 2)}`;
}

/**
 * Uma classe de erro personalizada projetada para ser consumida por um LLM para depuração.
 * Ela estrutura as informações de erro para imitar o objeto `request`
 * disponível nas Regras de Segurança do Firestore, fornecendo um contexto rico.
 */
export class FirestorePermissionError extends Error {
  public readonly request: SecurityRuleRequest;

  constructor(context: SecurityRuleContext) {
    // Constrói o objeto de requisição e a mensagem de erro.
    const requestObject = buildRequestObject(context);
    super(buildErrorMessage(requestObject));

    // Define o nome do erro para identificação.
    this.name = 'FirebaseError';
    // Anexa o objeto de requisição ao erro para acesso programático.
    this.request = requestObject;
  }
}
