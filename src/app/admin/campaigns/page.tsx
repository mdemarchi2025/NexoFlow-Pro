/**
 * CAMINHO: src/app/admin/campaigns/page.tsx
 * FINALIDADE: Aprovação de campanhas com SLA de 48h.
 */

'use client';

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminCampaignsPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Aprovação de Campanhas</h1>
      
      <Alert variant="destructive" className="bg-red-50 border-red-200">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertTitle className="text-red-800">Atenção ao Prazo</AlertTitle>
        <AlertDescription className="text-red-700">
          Campanhas pendentes devem ser analisadas em no máximo 48h para evitar atrasos na ativação.
        </AlertDescription>
      </Alert>

      {/* Tabela de Campanhas aqui... */}
      <div className="bg-white border rounded-lg p-8 text-center text-slate-400">
        Nenhuma campanha aguardando aprovação no momento.
      </div>
    </div>
  );
}