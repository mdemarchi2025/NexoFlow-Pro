// User Cliente. Página principal do painel do investidor, com KPIs de mercado e links para o pitch deck.
"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Landmark, ArrowRight, TrendingUp, Target, Users, FileText, ArrowLeft } from "lucide-react"
import Link from "next/link"

const kpiData = [
    { title: "Mercado Endereçável Total (TAM)", value: "R$ 5 Bi+", description: "Mercado de mídia Out-of-Home no Brasil.", icon: <Target className="h-6 w-6 text-blue-500" /> },
    { title: "Projeção de ROI (5 Anos)", value: "27x", description: "Retorno sobre o investimento projetado.", icon: <TrendingUp className="h-6 w-6 text-green-500" /> },
    { title: "Motoristas na Lista de Espera", value: "1.200+", description: "Tração inicial e interesse da comunidade.", icon: <Users className="h-6 w-6 text-yellow-500" /> },
];

const investmentTracks = [
    {
        title: "Venture Capital e Fundos",
        description: "Participe de rodadas Seed e Série A para escalar a operação nacionalmente. Foco em crescimento acelerado e domínio de mercado.",
        link: "/pitch"
    },
    {
        title: "Investidores Anjo",
        description: "Invista em lotes de tecnologia para cidades ou regiões específicas. Uma oportunidade de apoiar o crescimento local com alto potencial de retorno.",
        link: "/pitch"
    },
    {
        title: "Parceria Estratégica (Mídia)",
        description: "Agências e grandes anunciantes podem adquirir inventário de mídia antecipado com desconto, garantindo um canal premium e inovador.",
        link: "/pitch"
    },
]

export default function InvestorDashboardPage() {
    return (
        <div className="space-y-8">
            <Card className="bg-gradient-to-r from-primary/10 to-transparent border-primary/50">
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Landmark className="h-8 w-8 text-primary" />
                        <div>
                            <CardTitle className="text-2xl">Bem-vindo ao Portal do Investidor</CardTitle>
                            <CardDescription>O futuro da mídia e mobilidade começa aqui. Explore a oportunidade NexoFlow.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="mb-4">
                        NexoFlow é um ecossistema de publicidade hiper-segmentada que transforma o tempo de trânsito em monetização inteligente.
                        Convidamos você a analisar nossa proposta e se juntar a nós na vanguarda da inovação.
                    </p>
                     <div className="flex flex-wrap gap-4">
                        <Button asChild>
                            <Link href="/pitch">
                                <FileText className="mr-2 h-4 w-4" /> Acessar Pitch Deck Digital 
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href="/investors">
                                <ArrowLeft className="mr-2 h-4 w-4" /> Voltar à página de investidores
                            </Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-3">
                {kpiData.map((kpi, index) => (
                    <Card key={index} className="bg-card hover:border-primary/50 transition-colors">
                       <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                           <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
                           {kpi.icon}
                        </CardHeader>
                       <CardContent>
                            <div className="text-4xl font-bold">{kpi.value}</div>
                            <p className="text-xs text-muted-foreground mt-1">{kpi.description}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

             <div>
                <h2 className="text-2xl font-bold text-center mb-6">Oportunidades de Investimento</h2>
                <div className="grid md:grid-cols-3 gap-6">
                    {investmentTracks.map(track => (
                        <Card key={track.title} className="flex flex-col hover:border-primary/50 transition-colors">
                            <CardHeader>
                                <CardTitle>{track.title}</CardTitle>
                            </CardHeader>
                            <CardContent className="flex-1">
                                <p className="text-muted-foreground">{track.description}</p>
                            </CardContent>
                            <div className="p-6 pt-0">
                                <Button variant="outline" className="w-full" asChild>
                                    <Link href={track.link}>
                                        Saber Mais <ArrowRight className="ml-2 h-4 w-4" />
                                    </Link>
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    )
}
