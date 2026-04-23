// Marca o módulo para ser executado no cliente.
'use client';
// Importa o tipo de erro customizado para garantir a tipagem do evento.
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * Define a "forma" (shape) de todos os eventos possíveis e seus respectivos tipos de payload (dados).
 * Centralizar as definições de eventos aqui garante segurança de tipos em toda a aplicação.
 * Qualquer `emit` ou `on` para 'permission-error' deve usar o tipo `FirestorePermissionError`.
 */
export interface AppEvents {
  'permission-error': FirestorePermissionError;
}

// Um tipo genérico para uma função de callback.
type Callback<T> = (data: T) => void;

/**
 * Cria um emissor de eventos (pub/sub) fortemente tipado.
 * Ele usa um tipo genérico `T` que estende um registro de nomes de eventos para tipos de payload.
 * @returns Um objeto com métodos `on`, `off`, e `emit`.
 */
function createEventEmitter<T extends Record<string, any>>() {
  // O objeto `events` armazena arrays de callbacks, com as chaves sendo os nomes dos eventos.
  // A tipagem garante que um callback para um evento específico corresponda ao seu tipo de payload.
  const events: { [K in keyof T]?: Array<Callback<T[K]>> } = {};

  return {
    /**
     * Inscreve-se para ouvir um evento.
     * @param eventName O nome do evento para se inscrever.
     * @param callback A função a ser chamada quando o evento for emitido.
     */
    on<K extends keyof T>(eventName: K, callback: Callback<T[K]>) {
      if (!events[eventName]) {
        events[eventName] = [];
      }
      events[eventName]?.push(callback);
    },

    /**
     * Cancela a inscrição de um evento.
     * @param eventName O nome do evento do qual se desinscrever.
     * @param callback O callback específico a ser removido.
     */
    off<K extends keyof T>(eventName: K, callback: Callback<T[K]>) {
      if (!events[eventName]) {
        return;
      }
      events[eventName] = events[eventName]?.filter(cb => cb !== callback);
    },

    /**
     * Publica (emite) um evento para todos os inscritos.
     * @param eventName O nome do evento a ser emitido.
     * @param data O payload de dados que corresponde ao tipo do evento.
     */
    emit<K extends keyof T>(eventName: K, data: T[K]) {
      if (!events[eventName]) {
        return;
      }
      events[eventName]?.forEach(callback => callback(data));
    },
  };
}

// Cria e exporta uma instância única (singleton) do emissor de eventos,
// tipada com nossa interface AppEvents.
export const errorEmitter = createEventEmitter<AppEvents>();
