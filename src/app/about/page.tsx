'use client';

import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import Image from "next/image";
import { placeholderImages } from "@/lib/placeholder-images";
import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AboutPage() {

    useEffect(() => {
    const faders = document.querySelectorAll('.fade-in');
    const appearOptions = {
        threshold: 0.5,
        rootMargin: "0px 0px -50px 0px"
    };

    const appearOnScroll = new IntersectionObserver(function(entries, appearOnScroll) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('visible');
                appearOnScroll.unobserve(entry.target);
            }
        });
    }, appearOptions);

    faders.forEach(fader => {
        appearOnScroll.observe(fader);
    });

    return () => {
        faders.forEach(fader => {
            if (fader) {
                appearOnScroll.unobserve(fader);
            }
        });
    };
  }, []);

  return (
    <>
     <style jsx>{`
        .fade-in {
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }
        .fade-in.visible {
            opacity: 1;
            transform: translateY(0);
        }
      `}</style>
    <div className="flex flex-col min-h-screen bg-background">
      <SiteHeader />
      <main className="flex-1">
        {/* Seção Hero */}
        <section className="relative pt-32 pb-20 bg-primary text-primary-foreground text-center">
            <div className="absolute inset-0">
                 <Image 
                    src={placeholderImages.find(p => p.id === 'our-story')?.imageUrl || ''} 
                    alt="Nossa História"
                    fill
                    className="object-cover opacity-20"
                    data-ai-hint={placeholderImages.find(p => p.id === 'our-story')?.imageHint}
                />
            </div>
            <div className="container mx-auto px-6 relative">
                <h1 className="text-4xl md:text-5xl font-extrabold">A Jornada da OpenMid_Connect</h1>
                <p className="mt-4 max-w-3xl mx-auto text-lg text-primary-foreground/80">
                    Nascemos da visão de transformar a mobilidade urbana em um ecossistema de valor, conectando marcas, motoristas e passageiros de forma inteligente e sustentável.
                </p>
            </div>
        </section>

        {/* Seção Quem Somos */}
        <section className="py-20 bg-card fade-in">
            <div className="container mx-auto px-6">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div>
                        <h2 className="text-3xl font-bold text-foreground mb-4">Quem Somos</h2>
                        <p className="text-muted-foreground mb-4">
                            A OpenMid_Connect é uma empresa de tecnologia focada em inovação para o mercado de mídia e mobilidade. Nosso principal produto, o NexoFlow, é uma plataforma de mídia embarcada que utiliza Inteligência Artificial e dados geográficos para criar um canal de comunicação hiper-segmentado e de alto impacto.
                        </p>
                        <p className="text-muted-foreground">
                            Acreditamos no poder da conexão para gerar oportunidades. Nossa missão é criar um ciclo econômico justo, onde anunciantes alcançam resultados mensuráveis, motoristas parceiros obtêm uma nova fonte de renda, e passageiros são recompensados por sua atenção.
                        </p>
                    </div>
                    <div className="relative h-80 rounded-lg overflow-hidden shadow-lg">
                        <Image 
                            src={placeholderImages.find(p => p.id === 'who-we-are')?.imageUrl || ''}
                            alt="Nossa Equipe"
                            fill
                            className="object-cover"
                            data-ai-hint={placeholderImages.find(p => p.id === 'who-we-are')?.imageHint}
                        />
                    </div>
                </div>
            </div>
        </section>
        
      </main>
      <SiteFooter />
    </div>
    </>
  );
}