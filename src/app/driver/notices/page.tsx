// User Cliente. Página de avisos do motorista.
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Megaphone, ShieldCheck, MapPin } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Mock de dados para os avisos da plataforma. Em um cenário real, isso viria do Firestore.
const platformNotices = [
    {
        icon: <Megaphone className="h-4 w-4" />,
        title: "Novas Campanhas na sua Região!",
        description: "Campanhas de alta remuneração foram ativadas na Zona Sul. Fique online para maximizar seus ganhos."
    },
    {
        icon: <ShieldCheck className="h-4 w-4" />,
        title: "Atualização do App Obrigatória",
        description: "Uma nova versão do aplicativo está disponível com melhorias de performance e segurança. Atualize para continuar operando."
    },
];

// Mock de dados para os avisos de manutenção.
const maintenanceNotices = [
    {
        icon: <MapPin className="h-4 w-4" />,
        title: "Manutenção Programada - 15/09",
        description: "A plataforma ficará brevemente indisponível na madrugada de domingo para aplicarmos melhorias no sistema de mapas."
    },
]

/**
 * Página de Avisos para Motoristas.
 * 
 * Exibe uma lista de atualizações importantes, notícias e manutenções programadas
 * relevantes para os motoristas parceiros da plataforma NexoFlow.
 * Utiliza um sistema de abas para separar avisos gerais de manutenções.
 */
export default function DriverNoticesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Avisos e Manutenções</CardTitle>
        <CardDescription>Fique por dentro das últimas atualizações da plataforma e manutenções programadas.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="platform">
            <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2">
                <TabsTrigger value="platform">Avisos Gerais</TabsTrigger>
                <TabsTrigger value="maintenance">Manutenções</TabsTrigger>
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
                    {/* Mensagem exibida se não houver avisos */}
                    {platformNotices.length === 0 && (
                        <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-64">
                            <p className="text-muted-foreground">Nenhum aviso da plataforma no momento.</p>
                        </div>
                    )}
                </div>
            </TabsContent>
            <TabsContent value="maintenance" className="pt-4">
                 <div className="space-y-4">
                    {maintenanceNotices.map((notice, index) => (
                        <Alert key={index} variant="destructive">
                            {notice.icon}
                            <AlertTitle>{notice.title}</AlertTitle>
                            <AlertDescription>
                                {notice.description}
                            </AlertDescription>
                        </Alert>
                    ))}
                    {/* Mensagem exibida se não houver manutenções */}
                    {maintenanceNotices.length === 0 && (
                        <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-64">
                            <p className="text-muted-foreground">Nenhuma manutenção programada.</p>
                        </div>
                    )}
                </div>
            </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
