
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Locate, BrainCircuit, BarChart, FileText, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/app/site-footer';

const featureCards = [
    {
        Icon: Locate,
        title: "Geolocalização Inteligente",
        description: "Utilizamos geofencing de alta precisão para entregar anúncios apenas em áreas e horários relevantes.",
        colorClass: "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-900",
        iconColorClass: "text-blue-500",
    },
    {
        Icon: BrainCircuit,
        title: "Inteligência Artificial",
        description: "Nosso motor de decisão analisa dados em tempo real para selecionar o anúncio ideal.",
        colorClass: "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-900",
        iconColorClass: "text-yellow-500",
    },
    {
        Icon: BarChart,
        title: "Métricas em Tempo Real",
        description: "Acompanhe impressões, alcance e engajamento para medir o ROI com total precisão.",
        colorClass: "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-900",
        iconColorClass: "text-green-500",
    },
];

const contactFormSchema = z.object({
  name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres."),
  email: z.string().email("Por favor, insira um e-mail válido."),
  subject: z.string().min(5, "O assunto deve ter pelo menos 5 caracteres."),
  message: z.string().min(10, "A mensagem deve ter pelo menos 10 caracteres."),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

export default function HomePage() {
  const [isContactLoading, setContactLoading] = useState(false);
  const { toast } = useToast();
  
  const contactForm = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  async function onContactSubmit(values: ContactFormValues) {
    setContactLoading(true);
    const mailtoLink = `mailto:contato@openmidconnect.com?subject=${encodeURIComponent(values.subject)}&body=${encodeURIComponent(`Nome: ${values.name}\nEmail: ${values.email}\n\nMensagem:\n${values.message}`)}`;
    window.location.href = mailtoLink;
    toast({ title: 'Abrindo cliente de e-mail...' });
    contactForm.reset();
    setContactLoading(false);
  }

  return (
    <div className="text-foreground scroll-smooth">
      <style jsx>{`
        .hero-bg {
          background: linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--secondary)) 100%);
        }
      `}</style>
      
      <SiteHeader />

      <main>
        {/* Seção Hero - Identidade Renda+ */}
        <section className="hero-bg text-primary-foreground pt-24 pb-20 md:pt-32 md:pb-32">
          <div className="container mx-auto px-6 text-center">
            <div className="mb-8 flex justify-center animate-pulse">
                <Image
                    src="https://s12.gifyu.com/images/bvwaH.md.png"
                    alt="Programa Renda+"
                    width={320}
                    height={100}
                    className="drop-shadow-2xl"
                    priority
                />
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">OpenMid Connect</h1>
            <h2 className="text-2xl md:text-4xl font-semibold mt-2">Mova-se nessa direção. Sua marca em movimento.</h2>
            
            <div className="mt-8 max-w-3xl mx-auto bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 shadow-xl">
                <p className="text-xl md:text-2xl font-medium leading-relaxed italic">
                    "OpenMid Connect é um ecossistema tecnológico de <span className="text-yellow-300 font-bold">impacto social</span> que conecta pessoas, mobilidade e oportunidades através da plataforma NexoFlow e do programa <span className="text-yellow-300 font-bold">Renda+</span>"
                </p>
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-4">
                <Button asChild size="lg" className="bg-yellow-400 text-blue-900 hover:bg-yellow-300 font-bold px-8 shadow-lg">
                    <Link href="/signup?type=driver">Seja um Motorista Parceiro</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="bg-transparent text-white border-white hover:bg-white/10 font-bold px-8">
                    <Link href="/for-passengers">Área do Passageiro</Link>
                </Button>
            </div>
          </div>
        </section>

        {/* Seção Pesquisas de Validação Estratégica */}
        <section id="pesquisas" className="py-12 bg-background border-y">
            <div className="container mx-auto px-6">
                <div className="max-w-3xl mx-auto space-y-4">
                    <h3 className="text-center text-xl font-bold mb-6">Participe da Nossa Validação</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Button asChild variant="outline" className="h-16 text-sm border-green-500 text-green-500 hover:bg-green-500 hover:text-white transition-all">
                            <Link href="https://forms.office.com/r/u669pLceDG" target="_blank">
                                <FileText className="mr-2 h-5 w-5" />
                                Pesquisa Motoristas
                            </Link>
                        </Button>

                        <Button asChild variant="outline" className="h-16 text-sm border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white transition-all">
                            <Link href="https://forms.office.com/r/SWHtNMjRkz" target="_blank">
                                <FileText className="mr-2 h-5 w-5" />
                                Pesquisa Passageiros
                            </Link>
                        </Button>

                        <Button asChild variant="outline" className="h-16 text-sm border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white transition-all">
                            <Link href="https://forms.office.com/r/SWHtNMjRkz" target="_blank">
                                <FileText className="mr-2 h-5 w-5" />
                                Pesquisa Anunciantes
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </section>

        {/* Seção Solução */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold mb-12">Tecnologia que Move Resultados</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featureCards.map((card, index) => (
                <Card key={index} className={cn("h-full p-6 text-center transition-all duration-300 border-t-4", card.colorClass)}>
                    <card.Icon className={cn("w-10 h-10 mx-auto mb-4", card.iconColorClass)} />
                    <h3 className="text-xl font-semibold mb-2">{card.title}</h3>
                    <p className="text-muted-foreground text-sm">{card.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Seção Contato */}
        <section className="py-20 bg-background">
            <div className="container mx-auto px-6">
                <div className="text-center mb-10">
                    <h2 className="text-3xl font-bold">Vamos Conversar?</h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto">Tem alguma dúvida ou quer saber mais sobre a OpenMid?</p>
                </div>
                <Card className="max-w-2xl mx-auto">
                  <CardContent className="pt-6">
                    <Form {...contactForm}>
                      <form onSubmit={contactForm.handleSubmit(onContactSubmit)} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField name="name" control={contactForm.control} render={({ field }) => (
                                <FormItem><FormLabel>Nome</FormLabel><FormControl><Input placeholder="Seu nome" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField name="email" control={contactForm.control} render={({ field }) => (
                                <FormItem><FormLabel>E-mail</FormLabel><FormControl><Input type="email" placeholder="seu@email.com" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                        </div>
                        <FormField name="subject" control={contactForm.control} render={({ field }) => (
                            <FormItem><FormLabel>Assunto</FormLabel><FormControl><Input placeholder="Assunto da mensagem" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField name="message" control={contactForm.control} render={({ field }) => (
                            <FormItem><FormLabel>Mensagem</FormLabel><FormControl><Textarea placeholder="Como podemos ajudar?" rows={5} {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <Button type="submit" className="w-full" disabled={isContactLoading}>
                          {isContactLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Enviar Mensagem'}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
            </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
