'use client';

import { SiteFooter } from "@/app/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Briefcase } from "lucide-react";

export default function CareersPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative pt-32 pb-20 bg-card">
            <div className="container mx-auto px-6 text-center">
                <h1 className="text-4xl md:text-5xl font-extrabold text-primary">Carreiras</h1>
                <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
                    Junte-se a uma equipe que está redefinindo o futuro da mobilidade e da mídia.
                </p>
            </div>
        </section>

        <section className="py-20">
            <div className="container mx-auto px-6 max-w-4xl">
                <Card>
                    <CardHeader className="text-center">
                        <Briefcase className="h-12 w-12 mx-auto text-primary mb-4" />
                        <CardTitle>Oportunidades em Breve</CardTitle>
                        <CardDescription>
                            Estamos sempre em busca de talentos apaixonados por tecnologia e inovação.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                        <p className="text-muted-foreground">
                            No momento, não temos vagas abertas, mas nosso time está crescendo rapidamente. Se você acredita que pode contribuir para a nossa missão, sinta-se à vontade para nos enviar seu currículo.
                        </p>
                        <a href="mailto:rh@openmidconnect.com" className="mt-6 inline-block bg-primary text-primary-foreground font-bold py-2 px-6 rounded-md hover:bg-primary/90 transition-colors">
                            Envie seu Currículo
                        </a>
                    </CardContent>
                </Card>
            </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
