'use client';

// Endpoint para o qual os logs serão enviados (Pub/Sub via Cloud Function/Run)
const LOGGING_ENDPOINT = 'https://log-collector.nexo-flow.com/publish'; // Placeholder de Arquiteto

// Estado simulado da rede
let isNetworkOnline = true;

/**
 * Define o status da simulação de rede.
 * @param {'ONLINE' | 'OFFLINE'} status - O novo status da rede.
 */
export const setNetworkStatus = (status: 'ONLINE' | 'OFFLINE') => {
  console.log(`[Network] Status da rede alterado para: ${status}`);
  isNetworkOnline = status === 'ONLINE';
};


/**
 * Simula o envio de um lote de logs para o backend (Pub/Sub).
 * Em um cenário real, isso faria uma requisição HTTP POST para um endpoint.
 * @param {object} log - O objeto de log a ser enviado.
 * @returns {Promise<void>}
 */
export const sendLogToBackend = async (log: any): Promise<void> => {
  console.log(`[Network] Enviando log ID ${log.impression_id} para o backend...`);

  // Simula a latência da rede
  await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 500));

  // Verifica o status da rede simulada
  if (!isNetworkOnline) {
    throw new Error('Falha de rede simulada (OFFLINE).');
  }
  
  // Simula uma falha aleatória mesmo quando online
  if (Math.random() < 0.15) {
    throw new Error('Falha de rede simulada (aleatória).');
  }

  // Em um cenário real, a chamada fetch seria algo como:
  /*
  const response = await fetch(LOGGING_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ logs: [log] }),
  });

  if (!response.ok) {
    throw new Error(`HTTP Error: ${response.status}`);
  }
  */
  
  return Promise.resolve();
};
