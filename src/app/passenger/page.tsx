"use client"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Award, HelpCircle, Gift, Megaphone } from "lucide-react"
import Link from "next/link"

const passengerCentralCards = [
    {
        title: "Campanhas Disponíveis",
        description: "Assista aos anúncios, responda pesquisas e acumule Pontos Nexo.",
        icon: <Megaphone className="h-8 w-8 text-primary" />,
        href: "/passenger/campaigns"
    },
    {
        title: "Suas Recompensas",
        description: "Troque seus Pontos Nexo por prêmios, descontos e benefícios exclusivos.",
        icon: <Award className="h-8 w-8 text-primary" />,
        href: "/passenger/rewards"
    },
    {
        title: "Vantagens e Parceiros",
        description: "Confira os descontos e ofertas especiais que nossos parceiros têm para você.",
        icon: <Gift className="h-8 w-8 text-primary" />,
        href: "/passenger/perks"
    },
    {
        title: "Como Funciona?",
        description: "Entenda o sistema de pontos, níveis e como maximizar seus ganhos.",
        icon: <HelpCircle className="h-8 w-8 text-primary" />,
        href: "/passenger/how-it-works"
    }
];

export default function PassengerCentralPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Central do Passageiro</h1>
            <p className="text-muted-foreground">
                Seu hub para acessar campanhas, resgatar prêmios e explorar tudo que a NexoFlow oferece.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {passengerCentralCards.map(card => (
                    <Card key={card.title} className="text-center hover:border-primary transition-all">
                        <Link href={card.href} className="flex flex-col h-full">
                            <CardHeader>
                                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit mb-2">
                                    {card.icon}
                                </div>
                                <CardTitle className="text-lg">{card.title}</CardTitle>
                            </CardHeader>
                            <CardContent className="flex-1">
                                <p className="text-sm text-muted-foreground">{card.description}</p>
                            </CardContent>
                             <div className="p-4 pt-0">
                                <span className="text-sm font-semibold text-primary">Acessar...</span>
                            </div>
                        </Link>
                    </Card>
                ))}
            </div>
        </div>
    )
}
