'use client';

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/app/site-footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot } from "lucide-react";

export default function SupportPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1 pt-24 pb-12 flex items-center justify-center">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <Bot className="mx-auto h-12 w-12 text-primary" />
            <CardTitle className="mt-4">Suporte Inteligente em Breve</CardTitle>
            <CardDescription>
              Nosso chatbot com Inteligência Artificial está sendo treinado.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-muted-foreground">
              Estamos trabalhando para lançar um assistente virtual que poderá responder suas dúvidas sobre a plataforma em tempo real. Enquanto isso, para qualquer necessidade de suporte, por favor, entre em contato através do nosso e-mail.
            </p>
            <a href="mailto:contato@openmidconnect.com" className="mt-6 inline-block bg-primary text-primary-foreground font-bold py-2 px-6 rounded-md hover:bg-primary/90 transition-colors">
              contato@openmidconnect.com
            </a>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}
