'use client';

import Link from "next/link";
import Image from "next/image";
import { Trophy, Zap, Coins, CheckCircle2, ArrowRight, Gift, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/app/site-footer";
import { placeholderImages } from "@/lib/placeholder-images";

export default function ForPassengersPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <SiteHeader />
      
      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="relative py-20 md:py-32 overflow-hidden bg-gradient-to-br from-primary to-primary/90 text-primary-foreground">
            <div className="absolute inset-0 opacity-10">
                <Image 
                    src={placeholderImages.find(p => p.id === 'passenger-showcase')?.imageUrl || ''} 
                    alt="Background"
                    fill
                    className="object-cover"
                />
            </div>
            <div className="container mx-auto px-6 relative z-10">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div className="text-left space-y-6">
                        <div className="inline-flex items-center gap-2 bg-yellow-400/20 text-yellow-300 px-4 py-1.5 rounded-full border border-yellow-400/30 text-sm font-bold">
                            <Trophy className="h-4 w-4" />
                            SANTANDER X EXPLORER: RECONHECIMENTO GLOBAL
                        </div>
                        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
                            Seu tempo no trânsito agora vale <span className="text-yellow-400">Recompensas</span>.
                        </h1>
                        <p className="text-xl opacity-90 max-w-lg">
                            O NexoFlow transforma suas viagens em oportunidades de impacto social. Interaja com conteúdos exclusivos e ganhe pontos que ajudam a aumentar a renda de motoristas parceiros.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 pt-4">
                            <Button size="lg" className="bg-yellow-400 text-blue-900 hover:bg-yellow-300 font-bold text-lg" asChild>
                                <Link href="/perfil?type=passenger">Quero ser um Early Adopter</Link>
                            </Button>
                        </div>
                    </div>
                    <div className="hidden md:block relative h-[500px]">
                         <Image 
                            src={placeholderImages.find(p => p.id === 'passenger-showcase')?.imageUrl || ''} 
                            alt="Passageiro engajado"
                            fill
                            className="object-contain"
                            data-ai-hint="passenger smartphone"
                        />
                    </div>
                </div>
            </div>
        </section>

        {/* Social Validation */}
        <section className="py-16 bg-muted/30">
            <div className="container mx-auto px-6">
                <div className="max-w-4xl mx-auto text-center space-y-8">
                    <h2 className="text-3xl font-bold">Inovação validada pelo Santander X Explorer</h2>
                    <div className="grid sm:grid-cols-2 gap-8 text-left">
                        <div className="flex gap-4">
                            <div className="bg-primary/10 p-3 rounded-lg h-fit">
                                <Zap className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">NexoPoints</h3>
                                <p className="text-muted-foreground">Acumule pontos em cada interação. Suas viagens em veículos parceiros agora rendem benefícios reais e exclusivos.</p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <div className="bg-primary/10 p-3 rounded-lg h-fit">
                                <Coins className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">Impacto Social Renda+</h3>
                                <p className="text-muted-foreground">Ao interagir com as telas, você garante uma remuneração extra justa para o motorista que te leva.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        {/* Benefits */}
        <section className="py-20 bg-card">
            <div className="container mx-auto px-6">
                <div className="flex flex-col md:flex-row gap-12 items-center">
                    <div className="md:w-1/2 space-y-6">
                        <h2 className="text-3xl font-bold">Um ecossistema feito para transformar trajetos.</h2>
                        <ul className="space-y-4">
                            {[
                                "Acesso a cupons de desconto exclusivos em lojas locais e nacionais.",
                                "Conteúdo relevante e inteligente baseado no seu trajeto.",
                                "Participação direta na melhoria da renda de milhares de motoristas.",
                                "Tecnologia de ponta com propósito social validado internacionalmente."
                            ].map((text, i) => (
                                <li key={i} className="flex items-center gap-3">
                                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                                    <span>{text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="md:w-1/2 grid grid-cols-2 gap-4">
                        <Card className="bg-primary/5 border-none shadow-none p-6 text-center space-y-2">
                            <Gift className="h-10 w-10 mx-auto text-primary" />
                            <h4 className="font-bold">Vouchers</h4>
                        </Card>
                        <Card className="bg-secondary/5 border-none shadow-none p-6 text-center space-y-2">
                            <Star className="h-10 w-10 mx-auto text-secondary" />
                            <h4 className="font-bold">NexoPoints</h4>
                        </Card>
                    </div>
                </div>
            </div>
        </section>

        {/* Final CTA */}
        <section className="py-24 bg-muted/50 border-y text-center">
            <div className="container mx-auto px-6 space-y-8">
                <h2 className="text-3xl md:text-5xl font-extrabold">Pronto para transformar sua próxima viagem?</h2>
                <Button size="lg" className="h-14 px-8 text-lg font-bold" asChild>
                    <Link href="/perfil?type=passenger">
                        Cadastrar Agora <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                </Button>
                <p className="text-sm text-muted-foreground">Orgulhosamente participante do programa global Santander X Explorer.</p>
            </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
