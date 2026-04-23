// User Provedor. Página para editar uma campanha existente do anunciante.
'use client';

import CampaignForm from "@/components/campaign/CampaignForm";
import { useParams } from "next/navigation";

/**
 * Página de Edição de Campanha.
 * 
 * Esta página é um "Client Component" que utiliza o hook `useParams` do Next.js 
 * para capturar o `campaignId` da URL. Em seguida, ela renderiza o componente 
 * `CampaignForm`, passando o ID da campanha para que o formulário possa carregar,
 * exibir e permitir a edição dos dados existentes.
 */
export default function EditCampaignPage() {
  // O hook `useParams` captura os parâmetros dinâmicos da rota (neste caso, [campaignId]).
  const params = useParams();
  const campaignId = params.campaignId as string;

  // Renderiza o componente de formulário, passando o ID da campanha que deve ser editada.
  return (
    <div className="space-y-6">
      <CampaignForm campaignId={campaignId} />
    </div>
  );
}
