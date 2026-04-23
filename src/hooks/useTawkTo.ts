
'use client';

import { useEffect } from 'react';

// Define a interface para a API do Tawk_API para ter tipagem segura
declare global {
  interface Window {
    Tawk_API?: {
      onLoad?: () => void;
      visitor?: {
        name?: string;
        email?: string;
      };
      [key: string]: any;
    };
  }
}

interface VisitorData {
  name?: string;
  email?: string;
}

/**
 * Hook customizado para carregar e interagir com o widget do Tawk.to.
 *
 * @param propertyId - O ID da sua propriedade no Tawk.to.
 * @param widgetId - O ID do seu widget no Tawk.to.
 * @param visitorData - Dados do visitante (nome, email) para pré-preencher no chat.
 * @param enabled - Um booleano para controlar se o hook deve carregar o script.
 */
export const useTawkTo = (propertyId: string, widgetId: string, visitorData: VisitorData, enabled: boolean = true) => {
  useEffect(() => {
    // Não executa no lado do servidor ou se o hook estiver desabilitado
    if (typeof window === 'undefined' || !enabled) {
      return;
    }

    // Garante que o Tawk_API exista antes de usá-lo.
    window.Tawk_API = window.Tawk_API || {};
    const tawkApi = window.Tawk_API;


    // Define os dados do visitante antes do script carregar
    if (visitorData.name && visitorData.email) {
      tawkApi.visitor = {
        name: visitorData.name,
        email: visitorData.email,
      };
    }

    // Verifica se o script já não foi injetado para evitar duplicatas
    const scriptId = `tawkto-script-${widgetId}`;
    if (document.getElementById(scriptId)) {
      return;
    }

    // Cria e injeta o script do Tawk.to no DOM
    const s1 = document.createElement("script");
    const s0 = document.getElementsByTagName("script")[0];

    s1.id = scriptId;
    s1.async = true;
    s1.src = `https://embed.tawk.to/${propertyId}/${widgetId}`;
    s1.charset = 'UTF-8';
    s1.setAttribute('crossorigin', '*');
    
    if(s0 && s0.parentNode) {
        s0.parentNode.insertBefore(s1, s0);
    }

    // Função de limpeza para remover o script e a API ao desmontar o componente
    return () => {
      const scriptElement = document.getElementById(scriptId);
      if (scriptElement) {
        scriptElement.remove();
      }
    };

  }, [propertyId, widgetId, visitorData.name, visitorData.email, enabled]); // Recarrega se os dados do visitante ou o estado 'enabled' mudarem
};
