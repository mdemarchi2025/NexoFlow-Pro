
import { NextRequest, NextResponse } from 'next/server';
import { requestAd } from '@/services/AdRequestService';

/**
 * API Route para servir anúncios para o sistema de display externo.
 * 
 * Esta rota atua como a interface principal entre a plataforma NexoFlow e o 
 * sistema de veiculação de mídia. Ela recebe os parâmetros do dispositivo,
 * utiliza o AdRequestService para obter um anúncio (online ou offline) e 
 * retorna o contrato do anúncio em um formato JSON padronizado.
 * 
 * Query Params esperados:
 * - device_id: string
 * - lat: number
 * - long: number
 * - ts: number (Unix timestamp)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  // A lógica de validação de parâmetros seria mais robusta em produção.
  const deviceId = searchParams.get('device_id');
  const lat = searchParams.get('lat');
  const long = searchParams.get('long');
  
  if (!deviceId || !lat || !long) {
    return NextResponse.json({
      status: 'error',
      message: 'Parâmetros device_id, lat e long são obrigatórios.'
    }, { status: 400 });
  }

  try {
    const adContract = await requestAd();

    if (adContract) {
      // Mapeia o resultado do serviço para o formato de resposta da API
      const responsePayload = {
        status: 'success',
        ad_contract: {
          ad_id: adContract.id,
          media_url: adContract.url,
          impressions_ttl: adContract.duration_seconds,
          // Adicionar outros campos do contrato conforme necessário
        }
      };
      return NextResponse.json(responsePayload);
    } else {
      // Se nenhum anúncio for encontrado (nem online nem no cache)
      return NextResponse.json({ status: 'no_ad' });
    }

  } catch (error) {
    console.error("[API /serve] Erro ao processar requisição de anúncio:", error);
    return NextResponse.json({
      status: 'error',
      message: 'Erro interno do servidor ao tentar obter anúncio.'
    }, { status: 500 });
  }
}
