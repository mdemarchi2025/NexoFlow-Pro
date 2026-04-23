'use client';
    
// Importa tipos e funções do React e do SDK do Firestore.
import { useState, useEffect } from 'react';
import {
    DocumentReference,
    onSnapshot, // Função para ouvir um documento em tempo real.
    DocumentData,
    FirestoreError,
    DocumentSnapshot,
} from 'firebase/firestore';
// Importa nosso erro customizado para fornecer contexto em falhas de permissão.
import { FirestorePermissionError } from '@/firebase/errors';

/** Tipo utilitário que adiciona um campo 'id' a um tipo genérico T. */
type WithId<T> = T & { id: string };

/**
 * Interface para o valor de retorno do hook `useDoc`.
 * @template T O tipo dos dados do documento.
 */
export interface UseDocResult<T> {
    data: WithId<T> | null; // Dados do documento com ID, ou null se não houver dados.
    isLoading: boolean;       // `true` enquanto os dados estão sendo carregados.
    error: FirestoreError | Error | null; // Objeto de erro, ou null se não houver erro.
}

/**
 * Hook do React para se inscrever em um único documento do Firestore em tempo real.
 * Lida de forma segura com referências que podem ser nulas ou indefinidas.
 *
 * IMPORTANTE! A referência (`memoizedDocRef`) passada para este hook DEVE ser
 * memoizada com `useMemo`. Caso contrário, uma nova referência será criada a cada
 * renderização, causando um loop infinito de requisições ao Firestore.
 *
 * @template T O tipo opcional para os dados do documento.
 * @param {DocumentReference | null | undefined} memoizedDocRef -
 * A DocumentReference do Firestore. O hook aguardará se for nulo/indefinido.
 * @returns {UseDocResult<T>} Um objeto com `data`, `isLoading`, e `error`.
 */
export function useDoc<T = any>(
    memoizedDocRef: DocumentReference<DocumentData> | null | undefined,
): UseDocResult<T> {
    // Define o tipo para os dados do estado, que pode ser o objeto com ID ou nulo.
    type StateDataType = WithId<T> | null;

    // Estados para armazenar os dados, o status de carregamento e o erro.
    const [data, setData] = useState<StateDataType>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<FirestoreError | Error | null>(null);

    // `useEffect` para gerenciar a inscrição e a limpeza.
    useEffect(() => {
        // Flag para verificar se o componente ainda está montado. Evita atualizações de estado
        // em um componente desmontado, o que causaria memory leaks.
        let isActive = true;

        // 1. Lógica de guarda: se a referência do documento não estiver pronta, reseta o estado e sai.
        if (!memoizedDocRef) {
            if (isActive) {
                setIsLoading(false);
                setData(null);
                setError(null);
            }
            return;
        }

        // 2. Inicia o estado de carregamento, pois temos uma referência válida.
        if (isActive) {
            setIsLoading(true);
        }

        // 3. Cria o "ouvinte" (snapshot listener) do Firestore para o documento.
        const unsubscribe = onSnapshot(
            memoizedDocRef,
            // Callback de sucesso: executado sempre que os dados no documento mudam.
            (snapshot: DocumentSnapshot<DocumentData>) => {
                // SÓ atualiza o estado se o componente ainda estiver ativo.
                if (isActive) {
                    if (snapshot.exists()) {
                        // Se o documento existe, combina seus dados com o ID.
                        setData({ ...(snapshot.data() as T), id: snapshot.id });
                    } else {
                        // Se o documento não existe, define os dados como nulos.
                        setData(null);
                    }
                    setError(null); // Limpa qualquer erro anterior.
                    setIsLoading(false); // Finaliza o carregamento.
                }
            },
            // Callback de erro: executado se o listener falhar.
            (err: FirestoreError) => {
                // SÓ atualiza o estado se o componente estiver ativo.
                if (isActive) {
                    // Cria um erro contextual rico, útil para depuração.
                    const contextualError = new FirestorePermissionError({
                        operation: 'get',
                        path: memoizedDocRef.path,
                    });
                    
                    // Define o erro no estado.
                    setError(contextualError);
                    setIsLoading(false);
                }
            }
        );

        // 4. Função de limpeza: será chamada quando o componente for desmontado
        //    ou quando a dependência `memoizedDocRef` mudar.
        return () => {
            isActive = false; // Desativa o flag para prevenir atualizações de estado.
            unsubscribe();    // Cancela a inscrição do Firestore.
        };
    }, [memoizedDocRef]); // O hook re-executará se a referência do documento memoizada mudar.

    // Retorna o estado atual.
    return { data, isLoading, error };
}
