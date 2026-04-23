
'use client';

/**
 * Representa um item de mídia na playlist de cache.
 */
interface CachedMedia {
  id: string;
  type: 'video' | 'banner';
  url: string;
  duration_seconds: number;
  source: 'local_cache';
}

/**
 * Playlist de mídia em cache para simular um carrossel de anúncios offline.
 * Inclui vídeos com durações variadas (15-30s) conforme solicitado.
 */
const cachedMediaPlaylist: CachedMedia[] = [
  {
    id: 'cached-video-01',
    type: 'video',
    url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', // 15s
    duration_seconds: 15,
    source: 'local_cache',
  },
  {
    id: 'cached-video-02',
    type: 'video',
    url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', // 60s - Usaremos um trecho
    duration_seconds: 20, // Limitado a 20s
    source: 'local_cache',
  },
  {
    id: 'cached-video-03',
    type: 'video',
    url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', // 15s
    duration_seconds: 15,
    source: 'local_cache',
  },
   {
    id: 'cached-video-04',
    type: 'video',
    url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', // 15s
    duration_seconds: 15,
    source: 'local_cache',
  },
  {
    id: 'cached-banner-01',
    type: 'banner',
    url: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&auto=format&fit=crop',
    duration_seconds: 10,
    source: 'local_cache',
  },
  {
    id: 'institutional-video-01',
    type: 'video',
    url: 'https://storage.googleapis.com/nexopro-a7639.appspot.com/nexoflow/institutional_video_1.mp4',
    duration_seconds: 30, // Duração estimada, pode ser ajustada
    source: 'local_cache',
  }
];

let currentIndex = -1;

/**
 * Simula a busca por um anúncio em um cache local (regras offline).
 * Agora funciona como um carrossel, servindo o próximo item da playlist a cada chamada.
 * 
 * Não precisa mais de lat/long, pois a lógica de geolocalização seria
 * aplicada no backend se houvesse múltiplas regras de cache.
 * @returns {Promise<CachedMedia|null>} O anúncio em cache ou null.
 */
export const getCachedAd = async (): Promise<CachedMedia | null> => {
  console.log(`[GeoCache] Buscando no cache...`);
  
  // Avança para o próximo item na playlist, voltando ao início se chegar ao fim.
  currentIndex = (currentIndex + 1) % cachedMediaPlaylist.length;
  
  const adToServe = cachedMediaPlaylist[currentIndex];

  console.log(`[GeoCache] Servindo item #${currentIndex + 1} da playlist: ${adToServe.id}`);

  return Promise.resolve(adToServe);
};
