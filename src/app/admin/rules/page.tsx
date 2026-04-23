/**
 * CAMINHO: src/app/admin/rules/page.tsx
 * FINALIDADE: Dashboard de gerenciamento do Motor de Regras (Sua Imagem 2).
 */

'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Settings2, Activity, ShieldCheck } from "lucide-react";

export default function RulesEnginePage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Motor de Regras</h1>
          <p className="text-muted-foreground text-sm">Gerencie automações e políticas do sistema.</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" /> Nova Regra
        </Button>
      </div>

      {/* Stats - Baseado no seu print */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard title="TOTAL DE REGRAS" value="0" icon={<Activity className="text-blue-500" />} />
        <StatsCard title="ATIVAS" value="0" icon={<ShieldCheck className="text-green-500" />} />
        <StatsCard title="INATIVAS" value="0" icon={<Settings2 className="text-gray-500" />} />
      </div>

      {/* Empty State ou Tabela */}
      <Card className="border-dashed border-2 flex flex-col items-center justify-center p-12 text-center">
        <div className="bg-gray-100 p-4 rounded-full mb-4">
          <Settings2 className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="font-medium text-lg">Nenhuma regra encontrada</h3>
        <p className="text-muted-foreground mb-4">Comece criando uma automação para o fluxo de aprovacão.</p>
        <Button variant="outline" className="text-blue-600 border-blue-600">Criar minha primeira regra</Button>
      </Card>
    </div>
  );
}

function StatsCard({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}