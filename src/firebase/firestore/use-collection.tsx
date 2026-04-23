'use client';

// Importa tipos e funções do React e do SDK do Firestore.
import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot, // Função principal para ouvir coleções em tempo real.
  DocumentData,
  FirestoreError,
  QuerySnapshot,
  CollectionReference
} from 'firebase/firestore';

/** Tipo utilitário que adiciona um campo 'id' a um tipo genérico T. */
type WithId<T> = T & { id: string };

/**
 * Interface para o valor de retorno do hook `useCollection`.
 * @template T O tipo dos dados do documento.
 */
export interface UseCollectionResult<T> {
  data: WithId<T>[] | null; // Array de documentos com ID, ou null se não houver dados ou estiver carregando.
  isLoading: boolean;       // `true` enquanto os dados estão sendo carregados.
  error: FirestoreError | null; // Objeto de erro do Firestore, ou null se não houver erro.
}

/**
 * Hook do React para se inscrever em uma coleção ou query do Firestore em tempo real.
 * Lida com referências que podem ser nulas ou indefinidas, aguardando até que sejam válidas.
 *
 * IMPORTANTE! A query/referência (`memoizedTargetRefOrQuery`) passada para este hook
 * DEVE ser memoizada com `useMemo`. Caso contrário, uma nova referência será criada a cada
 * renderização, causando um loop infinito de requisições ao Firestore.
 *
 * @template T O tipo opcional para os dados do documento.
 * @param {CollectionReference | Query | null | undefined} memoizedTargetRefOrQuery -
 * A CollectionReference ou Query do Firestore. O hook aguardará se for nulo/indefinido.
 * @returns {UseCollectionResult<T>} Um objeto com `data`, `isLoading`, e `error`.
 */
export function useCollection<T = any>(
  memoizedTargetRefOrQuery: CollectionReference<DocumentData> | Query<DocumentData> | null | undefined,
): UseCollectionResult<T> {
  // Define o tipo para os itens no array de resultados.
  type ResultItemType = WithId<T>;

  // Estados para armazenar os dados, o status de carregamento e o erro.
  const [data, setData] = useState<ResultItemType[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  // `useEffect` para gerenciar a inscrição e a limpeza.
  useEffect(() => {
    // 1. Lógica de guarda: se a query/referência não estiver pronta, reseta o estado e sai.
    if (!memoizedTargetRefOrQuery) {
      setIsLoading(false);
      setData(null);
      setError(null);
      return;
    }
    
    // 2. Inicia o estado de carregamento.
    setIsLoading(true);

    // 3. Cria o "ouvinte" (snapshot listener) do Firestore.
    const unsubscribe = onSnapshot(
      memoizedTargetRefOrQuery,
      // Callback de sucesso: executado sempre que os dados na coleção mudam.
      (snapshot: QuerySnapshot<DocumentData>) => {
        // Mapeia os documentos do snapshot, adicionando o ID a cada objeto de dados.
        const results: ResultItemType[] = snapshot.docs.map(doc => ({
          ...(doc.data() as T), // Espalha os dados do documento.
          id: doc.id          // Adiciona o ID.
        }));
        
        // Atualiza os estados: define os dados, limpa qualquer erro anterior e finaliza o carregamento.
        setData(results);
        setError(null);
        setIsLoading(false);
      },
      // Callback de erro: executado se o listener falhar (ex: problemas de permissão).
      (error: FirestoreError) => {
        console.error("[useCollection] Firestore Error:", error);
        setError(error);
        setIsLoading(false);
      }
    );

    // 4. Função de limpeza: será chamada quando o componente for desmontado
    //    ou quando a dependência `memoizedTargetRefOrQuery` mudar.
    //    Isso cancela a inscrição para evitar vazamentos de memória.
    return () => unsubscribe();
  }, [memoizedTargetRefOrQuery]); // O hook re-executará se a query/referência memoizada mudar.
  
  // Retorna o estado atual para o componente que usa o hook.
  return { data, isLoading, error };
}
