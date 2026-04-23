'use client';

// Simulação de um banco de dados local (Fila Persistente) usando um array em memória.
// Em um app real (React Native), isso seria substituído por AsyncStorage, SQLite, ou WatermelonDB.
let logQueue: any[] = [];

/**
 * Insere um novo registro de log na fila.
 * @param {object} logEntry - O objeto de log a ser inserido.
 * @returns {Promise<void>}
 */
const insertLog = async (logEntry: any): Promise<void> => {
  // console.log(`[DB-Local] Inserindo Log ID: ${logEntry.impression_id}`);
  logQueue.push(logEntry);
  return Promise.resolve();
};

/**
 * Retorna um lote de logs com status 'PENDING'.
 * @param {number} limit - O número máximo de logs a serem retornados.
 * @returns {Promise<any[]>} Uma lista de logs pendentes.
 */
const getPendingLogs = async (limit: number): Promise<any[]> => {
  const pending = logQueue.filter(log => log.status === 'PENDING').slice(0, limit);
  // console.log(`[DB-Local] ${pending.length} logs pendentes encontrados.`);
  return Promise.resolve(pending);
};

/**
 * Retorna todos os logs na fila, independente do status.
 * @returns {Promise<any[]>} Uma lista de todos os logs.
 */
const getLogs = async (): Promise<any[]> => {
  return Promise.resolve(logQueue);
}

/**
 * Limpa todos os logs da fila. Usado para testes.
 * @returns {Promise<void>}
 */
const clearLogs = async (): Promise<void> => {
    console.log('[DB-Local] Cache de logs local foi limpo.');
    logQueue = [];
    return Promise.resolve();
}


/**
 * Marca um log como 'SENT' (enviado) na fila.
 * @param {string} impressionId - O ID da impressão do log a ser atualizado.
 * @returns {Promise<void>}
 */
const markLogAsSent = async (impressionId: string): Promise<void> => {
  const logIndex = logQueue.findIndex(log => log.impression_id === impressionId);
  if (logIndex > -1) {
    // Em vez de remover, alteramos o status, para manter o histórico do teste.
    logQueue[logIndex].status = 'SENT';
    console.log(`[DB-Local] Log ID ${impressionId} marcado como enviado.`);
  }
  return Promise.resolve();
};

export const LocalDatabase = {
  insertLog,
  getPendingLogs,
  getLogs,
  clearLogs,
  markLogAsSent,
};
