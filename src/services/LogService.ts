'use client';

import { v4 as uuidv4 } from 'uuid'; 
import { LocalDatabase } from './LocalDatabaseService'; 
import { sendLogToBackend } from './NetworkService'; 

// Assumindo constantes do dispositivo (Requisito 2.1)
const DEVICE_ID = 'MOBILE_ID_456XYZ'; 

interface LogEntry {
  impression_id: string;
  timestamp_start: string;
  vehicle_id: string;
  media_item_id: string;
  duration_viewed_seconds: number;
  latitude_on_view: number;
  longitude_on_view: number;
  is_click: boolean;
  type: 'IMPRESSION';
  status: 'PENDING' | 'SENT';
}

/**
 * 1. Gera e Armazena um Log de Impressão na Fila Persistente (Requisitos 2.1 e 2.2).
 * @param {string} campaignId ID da campanha que foi veiculada.
 * @param {number} durationSeconds Duração que o anúncio foi exibido.
 * @param {number} latitude Latitude no momento da impressão.
 * @param {number} longitude Longitude no momento da impressão.
 * @param {string} [impressionId] ID opcional para ser injetado em testes.
 * @returns {Promise<string>} O ID da impressão gerado.
 */
export const createAndPersistImpressionLog = async (
    campaignId: string, 
    durationSeconds: number, 
    latitude: number, 
    longitude: number,
    impressionId?: string
): Promise<string> => {
  // Se um ID de impressão for fornecido para teste, use-o; caso contrário, gere um novo UUID.
  const uniqueEventId = impressionId || uuidv4();
  const timestamp = new Date().toISOString();
  
  const logEntry: Omit<LogEntry, 'status'> & {status: 'PENDING'} = {
    impression_id: uniqueEventId,
    timestamp_start: timestamp,
    vehicle_id: DEVICE_ID,
    media_item_id: campaignId,
    duration_viewed_seconds: durationSeconds,
    latitude_on_view: latitude,
    longitude_on_view: longitude,
    is_click: false, 
    type: 'IMPRESSION',
    status: 'PENDING',
  };

  try {
    await LocalDatabase.insertLog(logEntry);
    console.log(`[LogGen] Impressão Persistida com sucesso. ID: ${uniqueEventId}`, logEntry);
    return uniqueEventId;
  } catch (error) {
    console.error("[LogGen] ERRO CRÍTICO: Falha ao persistir log localmente.", error);
    throw error;
  }
};

/**
 * 2. Protocolo de Sincronização: Envia logs pendentes para o Backend (Pub/Sub).
 * Implementa a política de Retry Exponencial (Requisito 2.3).
 */
export const syncLogsProtocol = async (onLogAttempt?: (message: string) => void) => {
  const MAX_RETRIES = 5;
  
  const logsToSync = await LocalDatabase.getPendingLogs(10); 

  if (logsToSync.length === 0) {
    onLogAttempt?.("[Sync] Nenhuma log pendente para sincronizar.");
    return;
  }

  onLogAttempt?.(`[Sync] Iniciando sincronização de ${logsToSync.length} logs...`);

  for (const log of logsToSync) {
    let attempt = 0;
    let success = false;
    
    while (attempt < MAX_RETRIES && !success) {
      try {
        await sendLogToBackend(log); 
        
        await LocalDatabase.markLogAsSent(log.impression_id); 
        onLogAttempt?.(`[Sync] Log ID ${log.impression_id} enviado com sucesso.`);
        success = true;
      } catch (error) {
        attempt++;
        const delay = Math.pow(2, attempt) * 1000 + (Math.random() * 1000); 
        
        if (attempt < MAX_RETRIES) {
          onLogAttempt?.(`[Sync] Falha no envio do Log ID ${log.impression_id} (Tentativa ${attempt}/${MAX_RETRIES}). Retry em ${Math.round(delay / 1000)}s.`);
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          onLogAttempt?.(`[Sync] Falha final ao enviar Log ID ${log.impression_id}. Permanecerá na fila.`);
        }
      }
    }
  }
};
