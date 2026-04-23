// User Cliente. Página que funciona como a "Central de Serviços" para o motorista.
"use client"
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { BookOpen, Gift, Shield, Users, HeartPulse, Wrench, Briefcase } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

// Array de objetos que define os cards de navegação da central.
// Agora inclui classes de cor para ícones e sombras para um design mais vibrante.
const driverCentralCards = [
    {
        title: "Manual do Motorista",
        description: "Acesse o guia completo com as melhores práticas e regras da plataforma.",
        icon: <BookOpen className="h-8 w-8" />,
        href: "/docs",
        colorClasses: "text-blue-500 shadow-blue-500/20"
    },
    {
        title: "Clube de Vantagens",
        description: "Descontos exclusivos em postos, oficinas e muito mais para você.",
        icon: <Gift className="h-8 w-8" />,
        href: "/driver/perks",
        colorClasses: "text-yellow-500 shadow-yellow-500/20"
    },
    {
        title: "Segurança e Suporte",
        description: "Encontre orientações de segurança e entre em contato com nosso suporte.",
        icon: <Shield className="h-8 w-8" />,
        href: "/support",
        colorClasses: "text-green-500 shadow-green-500/20"
    },
    {
        title: "Indique e Ganhe",
        description: "Convide outros motoristas para a NexoFlow e ganhe bônus exclusivos.",
        icon: <Users className="h-8 w-8" />,
        href: "/driver/referral",
        colorClasses: "text-purple-500 shadow-purple-500/20"
    },
    {
        title: "Saúde no Município",
        description: "Informações sobre programas de saúde e bem-estar na sua cidade.",
        icon: <HeartPulse className="h-8 w-8" />,
        href: "/driver/health",
        colorClasses: "text-red-500 shadow-red-500/20"
    },
    {
        title: "Manutenção do Veículo",
        description: "Dicas, lembretes e parceiros para cuidar bem do seu carro.",
        icon: <Wrench className="h-8 w-8" />,
        href: "/driver/maintenance",
        colorClasses: "text-gray-500 shadow-gray-500/20"
    },
    {
        title: "Painel de Empregos",
        description: "Veja vagas de emprego e oportunidades na sua região.",
        icon: <Briefcase className="h-8 w-8" />,
        href: "/driver/jobs",
        colorClasses: "text-orange-500 shadow-orange-500/20"
    }
];

/**
 * Página da Central do Motorista.
 * 
 * Funciona como um hub de acesso rápido para diversas ferramentas, guias e benefícios
 * para o motorista parceiro, como o manual, clube de vantagens, suporte, etc.
 * Os links são renderizados dinamicamente a partir do array `driverCentralCards`.
 */
export default function DriverCentralPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Central do Motorista</h1>
            <p className="text-muted-foreground">
                Seu espaço para encontrar guias, benefícios, dicas de segurança e muito mais.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {driverCentralCards.map(card => (
                    // O Link agora envolve todo o Card, tornando-o uma única unidade clicável
                    // e corrigindo a estrutura de componentes.
                    <Link href={card.href} key={card.title} className="block h-full">
                        <Card className={cn(
                            "text-center hover:border-primary/50 transition-all shadow-lg hover:shadow-xl flex flex-col h-full", 
                            card.colorClasses
                        )}>
                            <CardHeader>
                                <div className={cn("mx-auto bg-primary/10 p-4 rounded-full w-fit mb-2", card.colorClasses.split(' ')[0])}>
                                    {card.icon}
                                </div>
                                <CardTitle className="text-lg">{card.title}</CardTitle>
                            </CardHeader>
                            <CardContent className="flex-1">
                                <p className="text-sm text-muted-foreground">{card.description}</p>
                            </CardContent>
                            <CardFooter className="p-4 pt-0 justify-center">
                                <span className={cn("text-sm font-semibold", card.colorClasses.split(' ')[0])}>Saber mais...</span>
                            </CardFooter>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    )
}
