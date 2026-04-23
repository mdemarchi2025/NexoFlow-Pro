"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Printer, BookUser, LayoutTemplate } from "lucide-react"
import { useUser } from "@/firebase"
import { useState, useEffect } from "react"

interface DocItem {
    title: string;
    description: string;
    path?: string;
}

interface DocSection {
    title: string;
    items: DocItem[];
}

interface DocCategory {
    title: string;
    icon: React.ReactNode;
    description: string;
    sections: DocSection[];
}

const pageData: Record<string, DocCategory> = {
  requirements: {
    title: "Requisitos Funcionais e de Sistema",
    icon: <BookUser className="h-8 w-8" />,
    description: "As regras de negócio e os modelos conceituais que formam a base da plataforma NexoFlow.",
    sections: [
       {
        title: "Núcleo de Identidade",
        items: [
            { title: "Entidade 'User' Unificada", description: "Superclasse para todos os perfis (Motorista, Passageiro, Anunciante), centralizando dados comuns." },
            { title: "Ciclo de Vida do Usuário", description: "Fluxo completo desde o cadastro, seleção de perfil e roteamento via `/auth-check`." },
        ]
      },
      {
        title: "Núcleo Operacional (AdTech)",
        items: [
            { title: "Entidade 'SessaoOperacao'", description: "Vincula um motorista a um painel por um período." },
            { title: "Tempo Válido de Movimento", description: "A remuneração do motorista Free só é contabilizada com o veículo em movimento real." },
        ]
      },
    ]
  },
  frontend: {
    title: "Arquitetura Front-end",
    icon: <LayoutTemplate className="h-8 w-8" />,
    description: "Mapeamento das páginas e fluxos de interação do usuário.",
    sections: [
      {
        title: "Páginas Públicas",
        items: [
          { title: "Página Inicial", path: "/", description: "Landing page principal." },
          { title: "Para Passageiros", path: "/for-passengers", description: "Landing page Santander X Explorer." },
          { title: "Sobre a OpenMid", path: "/about", description: "Sobre a trajetória da empresa." },
        ]
      }
    ]
  },
};

export default function DocsPage() {
  const { profile } = useUser();
  const isAdmin = profile?.userType === 'admin' || profile?.userType === 'collaborator';
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4">
            <div className="space-y-12">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-bold">Documentação do Projeto</h1>
                  <p className="text-lg text-muted-foreground mt-2">Guia técnico e funcional da plataforma NexoFlow.</p>
                </div>
                <div className="flex gap-2">
                    {isAdmin && (
                       <Button asChild variant="outline">
                          <Link href="/admin/dashboard"><ArrowLeft className="mr-2 h-4 w-4" />Voltar</Link>
                       </Button>
                    )}
                     <Button onClick={handlePrint}><Printer className="mr-2 h-4 w-4" />Imprimir</Button>
                </div>
              </div>

              {isClient && Object.values(pageData).map(category => (
                 <Card key={category.title}>
                    <CardHeader>
                        <div className="flex items-center gap-4">
                           <div className="bg-primary/10 p-3 rounded-lg text-primary">{category.icon}</div>
                           <div>
                            <CardTitle className="text-2xl">{category.title}</CardTitle>
                            <CardDescription>{category.description}</CardDescription>
                           </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                       <div className="space-y-6">
                         {category.sections.map(section => (
                            <div key={section.title}>
                                <h4 className="font-semibold text-lg mb-4 border-b pb-2">{section.title}</h4>
                                <Accordion type="single" collapsible className="w-full">
                                    {section.items.map((item, index) => (
                                    <AccordionItem key={index} value={`item-${index}`}>
                                        <AccordionTrigger>
                                            <div className="flex flex-col text-left">
                                                <span>{item.title}</span>
                                                {('path' in item && item.path) && <code className="text-xs text-muted-foreground font-mono mt-1">{item.path}</code>}
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <p className="text-muted-foreground">{item.description}</p>
                                        </AccordionContent>
                                    </AccordionItem>
                                    ))}
                                </Accordion>
                            </div>
                         ))}
                       </div>
                    </CardContent>
                </Card>
              ))}
            </div>
        </div>
      </main>
    </div>
  )
}