
'use client';

import { Mail, Phone, Zap, Clock, TrendingUp, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function InvestorsPage() {
  return (
    <>
      <style jsx>{`
        .hero-bg {
            background-image: linear-gradient(135deg, hsl(var(--primary) / 0.95), hsl(var(--secondary) / 0.95)), 
                              url('https://picsum.photos/seed/tech-bg/1920/1080');
            background-size: cover;
            background-position: center;
        }
      `}</style>
    <div className="bg-background font-sans text-foreground">

    <SiteHeader />

    {/* Hero Section */}
    <section className="hero-bg text-primary-foreground py-20 md:py-32 shadow-xl mt-16">
        <div className="container mx-auto px-6 text-center">
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold mb-4 leading-tight">
                PROJETO NEXOFLOW
            </h1>
            <h2 className="text-xl sm:text-3xl font-medium mb-8 text-primary-foreground/80">
                <span className="font-bold">TRANSFORMANDO O TEMPO OCIOSO</span> EM UM ATIVO DE MÍDIA PREMIUM DE ATENÇÃO CATIVA.
            </h2>
            <p className="text-lg mb-10 max-w-3xl mx-auto text-primary-foreground/70">
                Midia Tech inovadora que integra mídia embarcada contextualizada ao ecossistema de mobilidade urbana.
            </p>
            
            <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 px-10 py-4 font-bold text-lg rounded-full shadow-2xl transform transition duration-300 hover:scale-105">
                <Link href="#contato">
                    CAPTE ESTA RECEITA: Investimento de R$ 3 MILHÕES
                </Link>
            </Button>
            <p className="mt-4 text-sm text-primary-foreground/70">Modelo comprovado e pronto para escalar.</p>
        </div>
    </section>

    {/* Seção de Problema & Solução (Visão Geral) */}
    <section id="visao" className="py-16 md:py-24 bg-card">
        <div className="container mx-auto px-6">
            <h2 className="text-4xl font-bold text-center mb-12 text-primary">A Evolução da Mídia OOH</h2>
            
            <div className="grid md:grid-cols-3 gap-10 max-w-5xl mx-auto">
                {/* Card 1: Nicho Inexplorado */}
                <div className="bg-background p-8 rounded-xl shadow-lg border-t-4 border-primary hover:shadow-xl transition duration-300">
                    <div className="text-3xl text-primary mb-4">
                        <Zap className="w-8 h-8"/>
                    </div>
                    <h3 className="text-xl font-semibold mb-3 text-foreground">O Nicho da Mobilidade</h3>
                    <p className="text-muted-foreground">O mercado de mídia OOH movimenta bilhões, mas o nicho de mídia embarcada e contextualizada na mobilidade urbana é ainda pouco explorado.</p>
                </div>

                {/* Card 2: Transformação de Ativo */}
                <div className="bg-background p-8 rounded-xl shadow-lg border-t-4 border-primary hover:shadow-xl transition duration-300">
                    <div className="text-3xl text-primary mb-4">
                        <Clock className="w-8 h-8"/>
                    </div>
                    <h3 className="text-xl font-semibold mb-3 text-foreground">Tempo Ocioso = Mídia</h3>
                    <p className="text-muted-foreground">Transformamos o tempo de espera e deslocamento de motoristas e passageiros em um <span className="font-semibold text-foreground">canal de mídia OOH mensurável</span>, altamente engajador.</p>
                </div>

                {/* Card 3: Modelo Sustentável */}
                <div className="bg-background p-8 rounded-xl shadow-lg border-t-4 border-primary hover:shadow-xl transition duration-300">
                    <div className="text-3xl text-primary mb-4">
                        <TrendingUp className="w-8 h-8"/>
                    </div>
                    <h3 className="text-xl font-semibold mb-3 text-foreground">Receita Recorrente</h3>
                    <p className="text-muted-foreground">Nosso modelo de negócio é sustentável e escalável, baseado exclusivamente em <span className="font-semibold text-foreground">receita recorrente de mídia</span> digital, garantindo crescimento contínuo.</p>
                </div>
            </div>
        </div>
    </section>

    {/* Seção de Tração e ROI (Resultados Alcançados) */}
    <section id="resultados" className="py-16 md:py-24 bg-gray-900 text-slate-50">
        <div className="container mx-auto px-6 text-center">
            <h2 className="text-4xl font-bold mb-12">Tração Comprovada e Retorno Robusto</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {/* Métrica 1: Receita por Hora */}
                <div className="bg-gradient-to-br from-blue-900 to-gray-800 p-6 rounded-xl shadow-2xl border-b-4 border-blue-400">
                    <p className="text-5xl font-extrabold mb-2 text-blue-300">R$ 4,68<sup className="text-xl">/h</sup></p>
                    <p className="text-sm font-semibold uppercase tracking-wider text-blue-300/80">RECEITA MÉDIA POR DISPOSITIVO</p>
                    <p className="text-xs text-slate-400 mt-2">(ROI Comprovado)</p>
                </div>

                {/* Métrica 2: LTV/CAC */}
                <div className="bg-gradient-to-br from-green-900 to-gray-800 p-6 rounded-xl shadow-2xl border-b-4 border-green-400">
                    <p className="text-5xl font-extrabold mb-2 text-green-300">≈ 27x</p>
                    <p className="text-sm font-semibold uppercase tracking-wider text-green-300/80">LTV / CAC (MODELO VALIDADO)</p>
                    <p className="text-xs text-slate-400 mt-2">(Prova de Tração)</p>
                </div>

                {/* Métrica 3: MVP */}
                <div className="bg-gradient-to-br from-yellow-900 to-gray-800 p-6 rounded-xl shadow-2xl border-b-4 border-yellow-400">
                    <p className="text-5xl font-extrabold mb-2 text-yellow-300">100%</p>
                    <p className="text-sm font-semibold uppercase tracking-wider text-yellow-300/80">MVP PRONTO E TESTADO</p>
                    <p className="text-xs text-slate-400 mt-2">(Sincronização Offline, Alta Performance)</p>
                </div>

                {/* Métrica 4: Parceria */}
                <div className="bg-gradient-to-br from-purple-900 to-gray-800 p-6 rounded-xl shadow-2xl border-b-4 border-purple-400">
                    <p className="text-5xl font-extrabold mb-2 text-purple-300">ÂNCORA</p>
                    <p className="text-sm font-semibold uppercase tracking-wider text-purple-300/80">PARCERIA ESTRATÉGICA FIRMADA</p>
                    <p className="text-xs text-slate-400 mt-2">(Em modelo de comodato)</p>
                </div>
            </div>
        </div>
    </section>

    {/* Seção de Objetivos e Roadmap (O Futuro do NexoFlow) */}
    <section id="objetivos" className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-6">
            <h2 className="text-4xl font-bold text-center mb-12 text-primary">Próximos Passos e Oportunidade</h2>

            <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto items-center">
                {/* Coluna de Metas (Roadmap) */}
                <div>
                    <h3 className="text-2xl font-semibold mb-6 text-foreground">Metas de Crescimento Acelerado:</h3>
                    
                    <ul className="space-y-6 text-lg">
                        <li className="flex items-start">
                            <span className="flex-shrink-0 mr-3 text-accent font-bold text-xl">1.</span>
                            <div>
                                <strong className="text-foreground">IA e Personalização:</strong> Implementar Inteligência Artificial para o motor de relevância e personalização de anúncios.
                            </div>
                        </li>
                        <li className="flex items-start">
                            <span className="flex-shrink-0 mr-3 text-accent font-bold text-xl">2.</span>
                            <div>
                                <strong className="text-foreground">Expansão Imediata (Ano 1):</strong> Escalar a rede para <span className="font-bold">5.000 veículos</span>, investindo em IA e logística.
                            </div>
                        </li>
                        <li className="flex items-start">
                            <span className="flex-shrink-0 mr-3 text-accent font-bold text-xl">3.</span>
                            <div>
                                <strong className="text-foreground">Liderança Nacional (Ano 2):</strong> Expansão para <span className="font-bold">25.000 veículos</span> e novas cidades, consolidando o NexoFlow como referência.
                            </div>
                        </li>
                        <li className="flex items-start">
                            <span className="flex-shrink-0 mr-3 text-accent font-bold text-xl">4.</span>
                            <div>
                                <strong className="text-foreground">Parcerias Estratégicas:</strong> Escalar parcerias de *barter* de mídia e financiamentos de hardware.
                            </div>
                        </li>
                    </ul>
                </div>

                {/* Coluna de CTA (Investimento) */}
                <div className="bg-card p-8 md:p-10 rounded-xl shadow-2xl text-center border-b-4 border-accent">
                    <h3 className="text-3xl font-bold mb-4 text-primary">Acelere a Próxima Fase da Mídia OOH</h3>
                    <p className="text-xl text-muted-foreground mb-6">
                        Para consolidar a operação e garantir a expansão nacional, buscamos <span className="font-bold text-foreground">Investimento Estratégico.</span>
                    </p>
                    
                    <div className="bg-secondary text-secondary-foreground p-5 rounded-lg mb-6">
                        <p className="text-2xl font-extrabold">META DE CAPTAÇÃO</p>
                        <p className="text-5xl font-extrabold mt-1">R$ 3 MILHÕES</p>
                    </div>

                    <Button asChild size="lg" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg rounded-full shadow-lg transform transition duration-300 hover:scale-[1.02]">
                        <Link href="#contato">QUERO ACELERAR ESTE CRESCIMENTO</Link>
                    </Button>
                </div>
            </div>
        </div>
    </section>

    {/* Seção de Contato */}
    <section id="contato" className="hero-bg text-primary-foreground py-16 rounded-t-3xl shadow-xl">
        <div className="container mx-auto px-6 text-center">
            <h2 className="text-4xl font-bold mb-4">OpenMidConnect</h2>
            <p className="text-xl mb-12 text-primary-foreground/80">Conectando Marcas, Motoristas e Passageiros em um Ecossistema de Valor Mútuo.</p>
            
            <div className="flex flex-col md:flex-row justify-center items-center space-y-6 md:space-y-0 md:space-x-12">
                
                {/* Email */}
                <div className="flex items-center">
                    <Mail className="w-8 h-8 mr-3 text-accent" />
                    <span className="text-lg">contato@openmidconnect.com</span>
                </div>
                
                {/* Telefone */}
                <div className="flex items-center">
                    <Phone className="w-8 h-8 mr-3 text-accent" />
                    <span className="text-lg">(12) 9 8122-5550</span>
                </div>
            </div>

            <p className="mt-12 text-sm text-primary-foreground/70">MOBILIDADE QUE COMUNICA.</p>
            <div className="mt-2 text-sm text-primary-foreground/70 flex justify-center items-center gap-4">
                <a href="https://www.openmidconnect.com" className="underline hover:text-white">www.openmidconnect.com</a>
                <span>|</span>
                <a href="https://www.openmidconnect.com.br" className="underline hover:text-white">www.openmidconnect.com.br</a>
            </div>
             <p className="mt-2 text-sm text-primary-foreground/70">© 2025 OpenMidConnect. Todos os direitos reservados.</p>
        </div>
    </section>
    <SiteFooter />
</div>
</>
  );
}
