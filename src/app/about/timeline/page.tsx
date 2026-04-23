'use client';

import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Building, Car, Users, Milestone, Rocket, Globe } from "lucide-react";

const timelineEvents = [
  {
    icon: <Milestone className="w-8 h-8 text-primary" />,
    year: "2025 (Q1)",
    title: "Concepção e MVP",
    description: "Nascimento da OpenMid_Connect e desenvolvimento do MVP do NexoFlow, validando o modelo de negócio com 50 veículos em uma cidade piloto."
  },
  {
    icon: <Building className="w-8 h-8 text-secondary" />,
    year: "2025 (Q3)",
    title: "Parcerias e Anunciantes Iniciais",
    description: "Fechamento dos primeiros contratos com anunciantes locais e agências, comprovando a demanda de mercado e a eficácia da plataforma."
  },
  {
    icon: <Car className="w-8 h-8 text-primary" />,
    year: "2026 (Q1)",
    title: "Expansão da Frota",
    description: "Com o modelo validado, a frota é expandida para 5.000 veículos, cobrindo as principais capitais do país e aumentando a capilaridade da rede."
  },
  {
    icon: <Users className="w-8 h-8 text-secondary" />,
    year: "2026 (Q4)",
    title: "Ecossistema de Passageiros",
    description: "Lançamento do programa de recompensas para passageiros, incentivando a interação com os anúncios e criando um novo fluxo de dados de engajamento."
  },
  {
    icon: <Rocket className="w-8 h-8 text-primary" />,
    year: "2027",
    title: "Escala Nacional",
    description: "Atingimos a marca de 25.000 veículos e iniciamos a implementação de otimizações de IA para o motor de recomendação de anúncios."
  },
  {
    icon: <Globe className="w-8 h-8 text-secondary" />,
    year: "2028+",
    title: "Visão de Futuro",
    description: "Internacionalização da plataforma e desenvolvimento de novas verticais de negócio, como análise de dados de mobilidade para o setor público e privado."
  }
];

export default function TimelinePage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 bg-card">
            <div className="container mx-auto px-6 text-center">
                <h1 className="text-4xl md:text-5xl font-extrabold text-primary">Nossa Jornada e Visão de Futuro</h1>
                <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
                    Desde a ideia inicial até a expansão global, acompanhe os marcos que definem a trajetória de crescimento e inovação do NexoFlow.
                </p>
            </div>
        </section>

        {/* Timeline Section */}
        <section className="py-20">
            <div className="container mx-auto px-6 max-w-4xl">
                 <div className="relative wrap overflow-hidden p-10 h-full">
                    <div className="absolute left-1/2 -translate-x-1/2 h-full border-2 border-primary/20 rounded-full"></div>
                    {timelineEvents.map((event, index) => (
                        <div key={index} className={`flex items-center w-full my-6 ${index % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                            <div className={`w-1/2 flex ${index % 2 === 0 ? 'justify-end pr-8' : 'justify-start pl-8'}`}>
                               <div className="bg-card p-6 rounded-lg shadow-lg border-l-4 border-primary w-full max-w-sm">
                                  <h3 className="text-xl font-bold text-primary">{event.year}</h3>
                                  <h4 className="font-semibold text-foreground text-lg mb-2">{event.title}</h4>
                                  <p className="text-muted-foreground text-sm">{event.description}</p>
                               </div>
                            </div>
                             <div className="absolute left-1/2 -translate-x-1/2 w-12 h-12 bg-background rounded-full border-4 border-primary flex items-center justify-center">
                               {event.icon}
                            </div>
                        </div>
                    ))}
                 </div>
            </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}