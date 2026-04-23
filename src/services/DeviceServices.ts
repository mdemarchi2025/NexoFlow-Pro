'use client';

// Placeholder para o ID do veículo. Em um cenário real, isso seria obtido
// de uma configuração segura no dispositivo.
export const ID_VEICULO = "VEHICLE_ID_001";

/**
 * Simula a obtenção da localização atual do dispositivo.
 * Em um cenário real, isso usaria a API de Geolocalização do navegador
 * ou um serviço de GPS nativo.
 * @returns {Promise<{latitude: number, longitude: number}>} As coordenadas atuais.
 */
export const getCurrentLocation = async (): Promise<{latitude: number, longitude: number}> => {
  // Simula uma localização em uma área movimentada para fins de demonstração
  return Promise.resolve({
    latitude: -23.5505, // Av. Paulista, São Paulo
    longitude: -46.6565,
  });
};
