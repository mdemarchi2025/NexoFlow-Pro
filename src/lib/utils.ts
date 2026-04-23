// User Provedor. Utilitário para combinar e mesclar classes do Tailwind CSS de forma inteligente.
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Timestamp } from 'firebase/firestore';


export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Converte com segurança um valor (string, Timestamp do Firestore, ou Date) para um objeto Date.
 * Retorna null se a conversão falhar, evitando erros de "Invalid time value".
 * @param timestamp O valor a ser convertido.
 * @returns Um objeto Date válido ou null.
 */
export const safeToDate = (timestamp: string | Timestamp | Date | undefined | null): Date | null => {
    if (!timestamp) {
        return null;
    }
    if (timestamp instanceof Date) {
        return timestamp;
    }
    // Handle Firestore Timestamp
    if (typeof (timestamp as any).toDate === 'function') {
        return (timestamp as Timestamp).toDate();
    }
    // Handle string
    if (typeof timestamp === 'string') {
        const date = new Date(timestamp);
        // Check if the created date is valid
        if (!isNaN(date.getTime())) {
            return date;
        }
    }
    // If it's not any of the above, we can't convert it.
    return null;
};
