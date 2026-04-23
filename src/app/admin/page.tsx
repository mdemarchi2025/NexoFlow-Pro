/**
 * CAMINHO: src/app/admin/page.tsx
 * FINALIDADE: Dashboard Principal com cards que levam às páginas de detalhe.
 */

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Users, MonitorPlay, Settings, Info } from "lucide-react";
import { AIConsultantPanel } from "@/features/admin/components/AIConsultantPanel";
import { cn } from "@/lib/utils"; // Importação que faltava para as cores funcionarem

export default function AdminDashboard() {
  const cards = [
    { title: "Usuários", description: "Gerencie aprovações de motoristas e anunciantes.", icon: Users, href: "/admin/users", color: "text-blue-600" },
    { title: "Campanhas", description: "Aprove e monitore anúncios ativos no sistema.", icon: MonitorPlay, href: "/admin/campaigns", color: "text-emerald-600" },
    { title: "Regras", description: "Configure o motor de automação e validação.", icon: Settings, href: "/admin/rules", color: "text-purple-600" },
  ];

  return (
    <div className="p-8 space-y-8">
      {/* NOVO: Painel de Inteligência no topo */}
      <AIConsultantPanel />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => (
          <Link key={card.href} href={card.href}>
            <Card className="hover:shadow-lg transition-all border-l-4 border-l-transparent hover:border-l-blue-500 cursor-pointer group">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  {card.title}
                </CardTitle>
                <card.icon className={cn("h-5 w-5", card.color)} />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-slate-400 mb-4">{card.description}</p>
                <div className="flex items-center text-[10px] font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Info className="h-3 w-3 mr-1" /> CLIQUE PARA DETALHES
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}