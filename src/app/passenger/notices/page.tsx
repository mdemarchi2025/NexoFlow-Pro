
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Megaphone, Award, ShoppingBag } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const platformNotices = [
    {
        icon: <Megaphone className="h-4 w-4" />,
        title: "Novo Sorteio Semanal: Vale-Viagem de R$500!",
        description: "Todas as viagens que você fizer esta semana geram um cupom para concorrer. Quanto mais viajar, mais chances de ganhar."
    },
    {
        icon: <Award className="h-4 w-4" />,
        title: "Atualização no Sistema de Pontos",
        description: "Agora, viagens em horários de pico valem o dobro de pontos! Aproveite para acumular mais rápido e trocar por recompensas."
    },
];

const partnerNotices = [
    {
        icon: <ShoppingBag className="h-4 w-4" />,
        title: "Desconto de 20% no 'Café do Viajante'",
        description: "Apresente seu app NexoFlow no 'Café do Viajante' e ganhe 20% de desconto em qualquer bebida. Válido até o final do mês."
    },
]

export default function PassengerNoticesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Avisos e Novidades</CardTitle>
        <CardDescription>Fique por dentro das últimas atualizações da plataforma e ofertas de parceiros.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="platform">
            <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2">
                <TabsTrigger value="platform">Avisos da Plataforma</TabsTrigger>
                <TabsTrigger value="partners">Avisos de Parceiros</TabsTrigger>
            </TabsList>
            <TabsContent value="platform" className="pt-4">
                <div className="space-y-4">
                    {platformNotices.map((notice, index) => (
                        <Alert key={index}>
                            {notice.icon}
                            <AlertTitle>{notice.title}</AlertTitle>
                            <AlertDescription>
                                {notice.description}
                            </AlertDescription>
                        </Alert>
                    ))}
                    {platformNotices.length === 0 && (
                        <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-64">
                            <p className="text-muted-foreground">Nenhum aviso da plataforma no momento.</p>
                        </div>
                    )}
                </div>
            </TabsContent>
            <TabsContent value="partners" className="pt-4">
                 <div className="space-y-4">
                    {partnerNotices.map((notice, index) => (
                        <Alert key={index}>
                            {notice.icon}
                            <AlertTitle>{notice.title}</AlertTitle>
                            <AlertDescription>
                                {notice.description}
                            </AlertDescription>
                        </Alert>
                    ))}
                    {partnerNotices.length === 0 && (
                        <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-64">
                            <p className="text-muted-foreground">Nenhum aviso de parceiros no momento.</p>
                        </div>
                    )}
                </div>
            </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
