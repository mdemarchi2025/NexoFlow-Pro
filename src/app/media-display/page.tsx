'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { createAndPersistImpressionLog, syncLogsProtocol } from '@/services/LogService';
import { Loader2, ServerOff, Wifi, PlayCircle, Trash2 } from 'lucide-react';
import { LocalDatabase } from '@/services/LocalDatabaseService';
import { setNetworkStatus } from '@/services/NetworkService';
import { ScrollArea } from '@/components/ui/scroll-area';
import GeoMediaDisplay from '@/components/GeoMediaDisplay';
import { requestAd } from '@/services/AdRequestService';

// Define a estrutura do objeto de mídia que o componente espera.
interface DisplayableMedia {
  id: string;
  type: 'video' | 'banner';
  url: string;
  duration_seconds: number;
}

export default function MediaDisplayPage() {
  const [log, setLog] = useState<string[]>([]);
  const [isRequesting, setIsRequesting] = useState(true); // Começa como true para a requisição inicial
  const [networkStatus, setNetStatus] = useState<'ONLINE' | 'OFFLINE'>('ONLINE');
  const [pendingLogs, setPendingLogs] = useState(0);
  // Tipa explicitamente o estado para aceitar o objeto de mídia ou nulo.
  const [mediaItem, setMediaItem] = useState<DisplayableMedia | null>(null);

  const addLog = useCallback((message: string) => {
    setLog(prev => [`[${new Date().toLocaleTimeString()}] ${message}`, ...prev.slice(0, 50)]);
  }, []);
  
  const updatePendingCount = useCallback(async () => {
    const logs = await LocalDatabase.getLogs();
    const pending = logs.filter(l => l.status === 'PENDING').length;
    setPendingLogs(pending);
  }, []);

  const handleRequestAd = useCallback(async (failNetwork = false) => {
    if (isRequesting) return;
    setIsRequesting(true);
    addLog('--- INICIANDO REQUISIÇÃO DE ANÚNCIO ---');
    
    // Configura o estado da rede para a simulação
    const newNetStatus = failNetwork ? 'OFFLINE' : 'ONLINE';
    setNetworkStatus(newNetStatus);
    setNetStatus(newNetStatus);
    addLog(`[REDE] Status da rede configurado para ${newNetStatus}.`);
    
    // 1. Requisita o anúncio (Online com fallback para Offline)
    const ad = await requestAd();
    
    if (ad) {
      setMediaItem(ad);
      addLog(`[VEICULAÇÃO] Exibindo mídia ID: ${ad.id}. Duração: ${ad.duration_seconds}s.`);
      
      // 2. Cria o Log de Impressão (mas não sincroniza ainda)
      const { latitude, longitude } = { latitude: -23.55, longitude: -46.65 }; // Localização simulada
      await createAndPersistImpressionLog(ad.id, ad.duration_seconds, latitude, longitude);
      await updatePendingCount();
      
      // 3. Inicia o protocolo de sincronização em segundo plano
      addLog('[SYNC] Protocolo de sincronização em segundo plano acionado.');
      syncLogsProtocol(addLog);

    } else {
      addLog('[VEICULAÇÃO] Nenhuma mídia encontrada (Online ou Offline). Display em modo de espera.');
      setMediaItem(null);
    }
    
    setIsRequesting(false);
    // Atualiza a contagem de pendentes no final
    setTimeout(updatePendingCount, 2000); 
  }, [addLog, isRequesting, updatePendingCount]);
  
  const handleClearCache = async () => {
    addLog('--- LIMPANDO CACHE LOCAL ---');
    await LocalDatabase.clearLogs();
    await updatePendingCount();
    setMediaItem(null);
    addLog('[CACHE] Fila de logs e display foram limpos.');
  };
  
  // Efeito para carregar a contagem inicial de logs e fazer a primeira requisição.
  useEffect(() => {
    updatePendingCount();
    // Inicia o ciclo automático na primeira carga.
    // O `isRequesting` garante que isso só rode uma vez no início.
    if(isRequesting) {
        setIsRequesting(false); // Libera o lock
        handleRequestAd(); // Dispara a primeira requisição
    }
  }, [updatePendingCount, handleRequestAd, isRequesting]);


  return (
    <div className="container mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
         <Card className="h-[60vh] min-h-[400px]">
            <GeoMediaDisplay 
              mediaItem={mediaItem}
              onPlaybackComplete={() => handleRequestAd()}
              isMuted={false}
            />
         </Card>
      </div>

      <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Demonstração de Veiculação</CardTitle>
              <CardDescription>
                A primeira mídia é requisitada automaticamente. Ao terminar, a próxima é buscada, criando um carrossel contínuo.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button onClick={() => handleRequestAd(false)} disabled={isRequesting} className="w-full">
                  {isRequesting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlayCircle className="mr-2 h-4 w-4" />}
                  Requisitar Próxima
                </Button>
                <Button onClick={handleClearCache} disabled={isRequesting} variant="outline">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Limpar
                </Button>
              </div>
               <Card className="bg-muted/50">
                 <CardContent className="pt-4 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                        <span>Rede:</span>
                        <span className={`font-bold ${networkStatus === 'ONLINE' ? 'text-green-500' : 'text-red-500'}`}>{networkStatus}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span>Fila de Logs:</span>
                        <span className="font-bold text-amber-500">{pendingLogs}</span>
                    </div>
                </CardContent>
              </Card>
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Logs de Simulação</CardTitle>
            </CardHeader>
            <CardContent>
                 <ScrollArea className="h-72 w-full rounded-md border bg-background p-4 font-mono text-xs">
                    {log.map((msg, index) => (
                        <p key={index} className="text-green-400">{msg}</p>
                    ))}
                    {log.length === 0 && <p className="text-muted-foreground">Aguardando início da simulação...</p>}
                 </ScrollArea>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
