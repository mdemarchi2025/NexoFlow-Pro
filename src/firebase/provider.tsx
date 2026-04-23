// Marca este módulo para execução no lado do cliente.
'use client';

// Importa tipos e funções do React e do SDK de Autenticação do Firebase.
import React, { DependencyList, createContext, useContext, ReactNode, useMemo, useState, useEffect } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';
import { Auth, User, onAuthStateChanged } from 'firebase/auth';
// Importa nosso componente ouvinte de erros customizado.
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

// Define a "forma" das props que o FirebaseProvider deve receber.
interface FirebaseProviderProps {
  children: ReactNode;      // Componentes filhos que serão envolvidos pelo provedor.
  firebaseApp: FirebaseApp; // A instância principal do Firebase App.
  firestore: Firestore;     // A instância do serviço Firestore.
  auth: Auth;               // A instância do serviço de Autenticação.
}

// Define a "forma" do estado interno de autenticação do usuário.
interface UserAuthState {
  user: User | null;         // O objeto do usuário do Firebase, ou nulo se não estiver logado.
  isUserLoading: boolean;    // `true` enquanto o estado de autenticação está sendo verificado.
  userError: Error | null;   // Um objeto de erro se a verificação de autenticação falhar.
}

// Define a "forma" do estado completo que será armazenado no Contexto Firebase.
export interface FirebaseContextState {
  areServicesAvailable: boolean; // `true` se os serviços principais (app, firestore, auth) foram fornecidos.
  firebaseApp: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null;
  userAuthState: UserAuthState; // O estado de autenticação aninhado.
}

// Cria o Contexto React. Será usado para fornecer e consumir o estado do Firebase.
export const FirebaseContext = createContext<FirebaseContextState | undefined>(undefined);

/**
 * Função utilitária para criar o cookie de sessão chamando nossa API route.
 * @param idToken O token de ID do Firebase do usuário.
 */
export async function createSessionCookie(idToken: string): Promise<void> {
  // Faz uma requisição POST para a API route que cria o cookie de sessão HttpOnly.
  const response = await fetch('/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });

  if (!response.ok) {
    throw new Error('Falha ao criar o cookie de sessão.');
  }
}

/**
 * Hook customizado para gerenciar o estado de autenticação do usuário em tempo real.
 * @param auth A instância do serviço de Autenticação.
 * @returns O estado de autenticação do usuário (`user`, `isUserLoading`, `userError`).
 */
function useProvideAuthState(auth: Auth | null): UserAuthState {
    const [userAuthState, setUserAuthState] = useState<UserAuthState>({
      user: null,
      isUserLoading: true,
      userError: null,
    });
  
    useEffect(() => {
      // Se a instância do Auth não estiver disponível, define o carregamento como falso.
      if (!auth) {
        setUserAuthState({ user: null, isUserLoading: false, userError: new Error("Serviço de autenticação não fornecido.") });
        return;
      }
  
      // `onAuthStateChanged` é um "ouvinte" que dispara sempre que o estado de login/logout muda.
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            // Força a atualização do token para obter as custom claims mais recentes.
            await firebaseUser.getIdToken(true); 
            setUserAuthState({ user: firebaseUser, isUserLoading: false, userError: null });
          } catch (error: any) {
            console.error("FirebaseProvider: Erro ao forçar a atualização do token:", error);
            setUserAuthState({ user: null, isUserLoading: false, userError: error });
          }
        } else {
          // Se não houver usuário, o estado de carregamento termina.
          setUserAuthState({ user: null, isUserLoading: false, userError: null });
        }
      },
      (error) => {
        // Callback de erro do onAuthStateChanged.
        console.error("FirebaseProvider: Erro no onAuthStateChanged:", error);
        setUserAuthState({ user: null, isUserLoading: false, userError: error });
      });
  
      // Função de limpeza: `unsubscribe` é chamado quando o componente é desmontado para evitar memory leaks.
      return () => unsubscribe();
    }, [auth]); // A dependência é `auth`, então o efeito re-executa se a instância mudar.
  
    return userAuthState;
}

/**
 * `FirebaseProvider` é o componente que gerencia e fornece os serviços do Firebase
 * e o estado de autenticação para toda a aplicação.
 */
export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({
  children,
  firebaseApp,
  firestore,
  auth,
}) => {
  // Usa o hook `useProvideAuthState` para obter o estado do usuário.
  const userAuthState = useProvideAuthState(auth);

  // `useMemo` garante que o valor do contexto só seja recalculado quando uma das dependências mudar.
  const contextValue = useMemo((): FirebaseContextState => {
    const servicesAvailable = !!(firebaseApp && firestore && auth);
    return {
      areServicesAvailable: servicesAvailable,
      firebaseApp: servicesAvailable ? firebaseApp : null,
      firestore: servicesAvailable ? firestore : null,
      auth: servicesAvailable ? auth : null,
      userAuthState,
    };
  }, [firebaseApp, firestore, auth, userAuthState]);

  return (
    <FirebaseContext.Provider value={contextValue}>
      {/* O FirebaseErrorListener é um componente invisível que captura erros de permissão emitidos globalmente. */}
      <FirebaseErrorListener />
      {children}
    </FirebaseContext.Provider>
  );
};

// Hook utilitário para acessar o contexto Firebase.
function useFirebaseContext() {
    const context = useContext(FirebaseContext);
    if (context === undefined) {
      throw new Error('useFirebase deve ser usado dentro de um FirebaseProvider.');
    }
    return context;
}

/**
 * Hook para acessar os serviços principais do Firebase e o estado do usuário.
 * Lança um erro se os serviços não estiverem disponíveis.
 */
export const useFirebase = () => {
  const context = useFirebaseContext();

  if (!context.areServicesAvailable || !context.firebaseApp || !context.firestore || !context.auth) {
    throw new Error('Serviços principais do Firebase não disponíveis. Verifique as props do FirebaseProvider.');
  }

  return {
    firebaseApp: context.firebaseApp,
    firestore: context.firestore,
    auth: context.auth,
    user: context.userAuthState.user,
    isUserLoading: context.userAuthState.isUserLoading,
    userError: context.userAuthState.userError,
  };
};

/** Hook para acessar a instância do Firebase Auth. */
export const useAuth = (): { auth: Auth | null } => {
  const context = useFirebaseContext();
  return { auth: context.auth };
};

/** Hook para acessar a instância do Firestore. */
export const useFirestore = (): Firestore | null => {
  const context = useFirebaseContext();
  return context.firestore;
};

/** Hook para acessar a instância do Firebase App. */
export const useFirebaseApp = (): FirebaseApp | null => {
  const context = useFirebaseContext();
  return context.firebaseApp;
};

// Tipo utilitário para "marcar" um objeto memoizado.
type MemoFirebase <T> = T & {__memo?: boolean};

/**
 * Hook `useMemo` com uma "marca" para debug, para ajudar a identificar objetos que deveriam ser memoizados.
 */
export function useMemoFirebase<T>(factory: () => T, deps: DependencyList): T | (MemoFirebase<T>) {
  const memoized = useMemo(factory, deps);
  
  if(typeof memoized !== 'object' || memoized === null) return memoized;
  (memoized as MemoFirebase<T>).__memo = true;
  
  return memoized;
}

/**
 * Hook específico para acessar o estado de autenticação do usuário.
 * @returns {UserAuthState} Objeto com `user`, `isUserLoading`, `userError`.
 */
export const useAuthState = (): UserAuthState => {
    const context = useFirebaseContext();
    return context.userAuthState;
};
