'use client';

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Server, Smartphone, Database, BrainCircuit, Paintbrush, ArrowRight } from "lucide-react";
import Link from "next/link";

const architectureLayers = [
    {
        icon: <Paintbrush className="w-10 h-10 text-blue-500" />,
        title: "Interface do Usuário (UI/UX)",
        tech: ["Next.js (App Router)", "React", "TypeScript", "Tailwind CSS", "ShadCN UI"],
        description: "Construída com Next.js 14 e o App Router para renderização otimizada no servidor (SSR/RSC) e performance. Usamos TypeScript para segurança de tipos e componentes ShadCN UI para uma interface moderna e acessível, estilizada com Tailwind CSS."
    },
    {
        icon: <Server className="w-10 h-10 text-green-500" />,
        title: "Backend e Lógica de Servidor",
        tech: ["Next.js (Server Actions)", "Vercel"],
        description: "A lógica de backend é gerenciada por Server Actions do Next.js, que permitem a execução de código seguro no servidor diretamente a partir de componentes React, eliminando a necessidade de uma API tradicional para muitas operações."
    },
    {
        icon: <Database className="w-10 h-10 text-yellow-500" />,
        title: "Banco de Dados e Autenticação",
        tech: ["Firebase", "Firestore", "Firebase Authentication"],
        description: "Utilizamos o Firebase como nosso backend-as-a-service. O Firestore serve como nosso banco de dados NoSQL, garantindo escalabilidade e consultas em tempo real, enquanto o Firebase Authentication gerencia o acesso seguro de todos os perfis de usuário."
    },
    {
        icon: <BrainCircuit className="w-10 h-10 text-purple-500" />,
        title: "Inteligência Artificial (IA)",
        tech: ["Genkit", "Google AI (Gemini)"],
        description: "Os recursos de IA, como o chatbot de suporte e o gerador de regras de preço, são orquestrados pelo Genkit. Ele se conecta aos modelos de linguagem da Google AI (Gemini) para processar as solicitações e gerar respostas inteligentes e contextualizadas."
    },
     {
        icon: <Smartphone className="w-10 h-10 text-red-500" />,
        title: "Lógica de Veiculação (Client-Side)",
        tech: ["Service Logic", "TypeScript"],
        description: "No lado do cliente, uma camada de serviços em TypeScript gerencia a requisição de anúncios, o cache local (fallback) e o envio de logs de impressão, garantindo a resiliência e o funcionamento offline da plataforma de mídia."
    },
];

export default function ArchitecturePage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 bg-card">
            <div className="container mx-auto px-6 text-center">
                <h1 className="text-4xl md:text-5xl font-extrabold text-primary">Arquitetura NexoFlow</h1>
                <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
                    Uma visão transparente sobre as tecnologias e os princípios que tornam o NexoFlow uma plataforma robusta, escalável e inteligente.
                </p>
            </div>
        </section>

        {/* Architecture Layers Section */}
        <section className="py-20">
            <div className="container mx-auto px-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {architectureLayers.map((layer, index) => (
                        <Card key={index} className="flex flex-col">
                            <CardHeader className="items-center text-center">
                                {layer.icon}
                                <CardTitle className="mt-4">{layer.title}</CardTitle>
                            </CardHeader>
                            <CardContent className="flex-1 space-y-4 text-center">
                                <p className="text-muted-foreground text-sm">{layer.description}</p>
                                <div className="pt-2">
                                    <h4 className="font-semibold text-xs uppercase text-muted-foreground tracking-wider mb-2">Tecnologias</h4>
                                    <div className="flex flex-wrap gap-2 justify-center">
                                        {layer.tech.map(t => <span key={t} className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">{t}</span>)}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                 </div>

                 <Card className="mt-12 bg-primary/10 border-primary/20">
                    <CardHeader>
                        <CardTitle>Demonstração Prática</CardTitle>
                        <p className="text-muted-foreground">Quer ver a lógica de veiculação e resiliência offline em ação?</p>
                    </CardHeader>
                    <CardContent>
                        <Link href="/media-display" className="flex items-center justify-between p-4 rounded-lg bg-background hover:bg-muted transition-colors">
                           <div>
                                <h4 className="font-semibold">Teste de Veiculação de Mídia</h4>
                                <p className="text-sm text-muted-foreground">Simule requisições ao 'Serving Layer', falhas de rede e o envio de logs de impressão.</p>
                           </div>
                           <ArrowRight className="h-5 w-5 text-primary" />
                        </Link>
                    </CardContent>
                 </Card>
            </div>
        </section>

      </main>
      <SiteFooter />
    </div>
  );
}
