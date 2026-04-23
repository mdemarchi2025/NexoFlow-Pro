'use client';

import Link from "next/link";
import { ArrowLeft, CheckCircle, Clock, BarChart, Mail, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function PitchPage() {
  return (
    <>
      <style jsx>{`
        .hero-bg {
          background: linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--secondary)) 100%);
        }
      `}</style>
      <div className="bg-background text-foreground">
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex justify-end">
            <Button variant="outline" asChild>
                <Link href="/investor/dashboard">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar ao Painel do Investidor
                </Link>
            </Button>
        </div>

        {/* Hero Section */}
        <section className="hero-bg text-primary-foreground pt-20 pb-32 text-center rounded-b-3xl shadow-xl mt-4">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-4">
                    Garanta <span className="text-yellow-300">Retorno Real</span>. Pague Apenas pelo <span className="text-yellow-300">Engajamento</span>.
                </h1>
                <p className="text-lg md:text-xl mb-8 opacity-90">
                    O NexoFlow é a plataforma de mídia embarcada por geolocalização que transforma visualizações passivas em interações diretas e mensuráveis.
                </p>
                <Button size="lg" className="bg-yellow-400 text-blue-900 font-bold text-lg rounded-full shadow-lg hover:bg-yellow-300 uppercase tracking-wider transform transition duration-300 hover:scale-105" asChild>
                    <Link href="#simular">
                        Crie Sua Campanha de Alto Impacto
                    </Link>
                </Button>
                <p className="mt-4 text-sm opacity-75">
                    Retorno sobre Investimento (ROI) e metas de interação garantidos.
                </p>
            </div>
        </section>

        {/* Seção Proposta de Valor */}
        <section id="proposta" className="py-20 bg-card">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-12 relative inline-block after:content-[''] after:absolute after:left-1/2 after:-translate-x-1/2 after:bottom-[-10px] after:w-1/4 after:h-1 after:bg-primary after:rounded-full">
                    Por que o NexoFlow?
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    <Card className="text-center p-6 bg-background border-t-4 border-primary hover:shadow-xl transition duration-300">
                        <CheckCircle className="w-10 h-10 mx-auto mb-4 text-primary" />
                        <CardTitle className="text-xl font-bold text-foreground mb-3">Compensação Inteligente (SCEI)</CardTitle>
                        <CardDescription>A sua campanha só termina quando a meta de interações contratada for **realmente atingida**. Garantia total de entrega e resultados.</CardDescription>
                    </Card>
                     <Card className="text-center p-6 bg-background border-t-4 border-yellow-500 hover:shadow-xl transition duration-300">
                        <Clock className="w-10 h-10 mx-auto mb-4 text-yellow-500" />
                        <CardTitle className="text-xl font-bold text-foreground mb-3">Incentivo Imediato (NexoBon)</CardTitle>
                        <CardDescription>Nossa métrica NexoBon valoriza a interação rápida dos passageiros (2.0x nos primeiros dias), gerando **urgência** e ação imediata para a sua marca.</CardDescription>
                    </Card>
                     <Card className="text-center p-6 bg-background border-t-4 border-destructive hover:shadow-xl transition duration-300">
                        <BarChart className="w-10 h-10 mx-auto mb-4 text-destructive" />
                        <CardTitle className="text-xl font-bold text-foreground mb-3">Orçamento Modular (NexoBag)</CardTitle>
                        <CardDescription>Escolha o que é mais importante: Exibição, Clique, QR Code ou Pesquisa. O NexoBag permite que você monte seu pacote de ações e recompensas.</CardDescription>
                    </Card>
                </div>
            </div>
        </section>
        
        {/* Seção Modelos de Pagamento */}
        <section id="modelos" className="py-20 bg-muted">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">
                    Seu Investimento, Seus Resultados
                </h2>
                <p className="text-lg md:text-xl text-muted-foreground mt-4 mb-10">Oferecemos 4 modelos de campanha flexíveis para se adequar a qualquer objetivo de marketing:</p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="border-b-4 border-primary">
                        <CardHeader><CardTitle className="text-primary">CPV</CardTitle><CardDescription>Custo por Visualização</CardDescription></CardHeader>
                        <CardContent><p>Pague pelo número de exibições da sua marca nas telas embarcadas.</p></CardContent>
                    </Card>
                    <Card className="border-b-4 border-yellow-500">
                        <CardHeader><CardTitle className="text-yellow-500">CPE</CardTitle><CardDescription>Custo por Engajamento</CardDescription></CardHeader>
                        <CardContent><p>Focado em Ação: pague por meta de interações atingidas (bônus extra por resultado).</p></CardContent>
                    </Card>
                     <Card className="border-b-4 border-destructive">
                        <CardHeader><CardTitle className="text-destructive">CPI</CardTitle><CardDescription>Campanha Inteligente</CardDescription></CardHeader>
                        <CardContent><p>A combinação perfeita: pagamento base + bônus robusto por engajamento.</p></CardContent>
                    </Card>
                    <Card className="border-b-4 border-green-500">
                        <CardHeader><CardTitle className="text-green-500">Assinatura Mensal</CardTitle><CardDescription>Presença Contínua</CardDescription></CardHeader>
                        <CardContent><p>Pagamento fixo para presença contínua, relatórios mensais e prioridade na rede.</p></CardContent>
                    </Card>
                </div>
            </div>
        </section>

        {/* Seção Sustentabilidade */}
        <section id="ganhos" className="py-20 bg-card text-center">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4 relative inline-block after:content-[''] after:absolute after:left-1/2 after:-translate-x-1/2 after:bottom-[-10px] after:w-1/4 after:h-1 after:bg-primary after:rounded-full">
                    Um Ciclo Econômico Justo e Sustentável
                </h2>
                <p className="text-lg md:text-xl text-muted-foreground my-8 max-w-3xl mx-auto">
                    O NexoFlow garante que todos os participantes sejam recompensados de forma previsível e justa, criando um ecossistema de engajamento ativo e contínuo.
                </p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
                    <Card className="p-6 bg-blue-50 dark:bg-blue-900/20"><p className="text-4xl md:text-5xl font-extrabold text-blue-600 dark:text-blue-400">40%</p><h3 className="text-lg font-semibold mt-2">Plataforma</h3></Card>
                    <Card className="p-6 bg-green-50 dark:bg-green-900/20 relative"><p className="text-4xl md:text-5xl font-extrabold text-green-600 dark:text-green-400">35%</p><h3 className="text-lg font-semibold mt-2">Motoristas</h3><div className="absolute -top-3 -right-3 bg-destructive text-white text-xs font-bold px-3 py-1 rounded-full">Renda Variável</div></Card>
                    <Card className="p-6 bg-yellow-50 dark:bg-yellow-900/20"><p className="text-4xl md:text-5xl font-extrabold text-yellow-600 dark:text-yellow-400">20%</p><h3 className="text-lg font-semibold mt-2">Passageiros</h3></Card>
                    <Card className="p-6 bg-gray-200 dark:bg-gray-700/50"><p className="text-4xl md:text-5xl font-extrabold text-gray-700 dark:text-gray-300">5%</p><h3 className="text-lg font-semibold mt-2">Fundo Técnico</h3></Card>
                </div>
            </div>
        </section>

        {/* Simulação e CTA Final */}
        <section id="simular" className="py-24 hero-bg text-white text-center rounded-t-3xl mt-10">
            <div className="max-w-4xl mx-auto px-4">
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold mb-4">Pronto para Lançar Sua Campanha "Verão Conectado"?</h2>
                <p className="text-lg md:text-xl mb-8 opacity-90">Uma campanha de R$20.000 com meta de 5.000 interações pode gerar R$1.500 em bônus e um engajamento superior ao esperado.</p>
                
                <Card className="p-8 max-w-lg mx-auto text-left text-card-foreground">
                    <div className="text-center">
                        <h3 className="text-xl font-bold mb-4">Solicite uma Simulação Personalizada</h3>
                        <p className="text-muted-foreground mb-6">Entre em contato para desenharmos a campanha ideal para sua marca.</p>
                        <Button size="lg" className="bg-destructive hover:bg-destructive/90 w-full" asChild>
                          <a href="mailto:contato@nexoflow.com.br">Entrar em Contato</a>
                        </Button>
                    </div>
                </Card>
            </div>
        </section>

        {/* Footer */}
        <footer className="bg-gray-800 text-white py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm">
                <div className="mb-4"><p className="font-bold">NexoFlow: Monetização Inteligente, Recompensas e Engajamento Real.</p></div>
                <div className="space-x-4">
                    <Link href="/privacy" className="hover:text-blue-400">Política de Privacidade</Link>
                </div>
                <p className="mt-4 opacity-70">&copy; 2024 NexoFlow. Todos os direitos reservados.</p>
            </div>
        </footer>
      </div>
    </>
  );
}
