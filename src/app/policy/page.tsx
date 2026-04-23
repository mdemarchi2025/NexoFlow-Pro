'use client';

import { SiteFooter } from "@/app/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Car, Building2, Users, CheckCircle, Star } from "lucide-react";

export default function PolicyPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <SiteHeader />
      <main className="flex-1">
        {/* Header / Hero Section */}
        <header className="bg-primary text-primary-foreground py-16 px-4 md:px-8 shadow-xl">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold mb-4 leading-tight">
                    Política OpenMid_Connect:
                </h1>
                <h2 className="text-xl sm:text-3xl font-light opacity-90">
                    Conexão, Transparência e Valor Compartilhado
                </h2>
                <p className="mt-6 text-base sm:text-lg max-w-4xl">
                    Na OpenMid_Connect, acreditamos que tecnologia só faz sentido quando melhora vidas, fortalece relações e cria oportunidades reais. Por isso, nossa política é fundamentada em três pilares centrais.
                </p>
            </div>
        </header>

        {/* Main Content - Policy Pillars */}
        <div className="max-w-7xl mx-auto py-12 px-4 md:px-8">

            {/* Pillar 1: Ganha-Ganha */}
            <section className="mb-12">
                <h3 className="text-2xl sm:text-3xl font-bold text-primary mb-6 border-l-4 border-green-500 pl-4">
                    1. Política do Ganha-Ganha
                </h3>
                <p className="text-lg text-muted-foreground mb-6">
                    Nada é sustentável se apenas um lado ganha.
                </p>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Beneficiary Cards */}
                    <div className="transform transition-transform duration-300 hover:-translate-y-1 bg-card p-6 rounded-xl shadow-lg border-t-4 border-green-500">
                        <div className="text-green-500 text-3xl mb-3">
                            <Car className="w-8 h-8"/>
                        </div>
                        <p className="font-semibold text-lg text-card-foreground">Motoristas</p>
                        <p className="text-sm text-muted-foreground">Benefícios de remuneração e recursos que facilitam a rotina.</p>
                    </div>

                    <div className="transform transition-transform duration-300 hover:-translate-y-1 bg-card p-6 rounded-xl shadow-lg border-t-4 border-green-500">
                        <div className="text-green-500 text-3xl mb-3">
                           <Building2 className="w-8 h-8" />
                        </div>
                        <p className="font-semibold text-lg text-card-foreground">Empresas e Anunciantes</p>
                        <p className="text-sm text-muted-foreground">Recebem inteligência real e resultados mensuráveis.</p>
                    </div>
                    
                    <div className="transform transition-transform duration-300 hover:-translate-y-1 bg-card p-6 rounded-xl shadow-lg border-t-4 border-green-500">
                         <div className="text-green-500 text-3xl mb-3">
                            <Users className="w-8 h-8" />
                        </div>
                        <p className="font-semibold text-lg text-card-foreground">Usuários Finais e Comunidade</p>
                        <p className="text-sm text-muted-foreground">Inovação com utilidade real e impacto social positivo.</p>
                    </div>
                </div>
                <p className="mt-6 text-muted-foreground italic">
                    Cada recurso, funcionalidade e modelo de remuneração é pensado para criar um ecossistema saudável, próspero e justo.
                </p>
            </section>
            
            {/* Pillar 2: Transparência e Ética */}
            <section className="mb-12 pt-8">
                <h3 className="text-2xl sm:text-3xl font-bold text-primary mb-6 border-l-4 border-secondary pl-4">
                    2. Transparência e Ética em Todas as Etapas
                </h3>
                <p className="text-muted-foreground mb-6">
                    A OpenMid_Connect mantém uma postura firme de:
                </p>
                <ul className="list-none space-y-3">
                    <li className="flex items-start text-lg">
                        <span className="text-secondary font-bold mr-3 text-2xl">•</span>
                        <span className="text-card-foreground">Clareza nas informações</span>
                    </li>
                    <li className="flex items-start text-lg">
                        <span className="text-secondary font-bold mr-3 text-2xl">•</span>
                        <span className="text-card-foreground">Regras simples e compreensíveis</span>
                    </li>
                    <li className="flex items-start text-lg">
                        <span className="text-secondary font-bold mr-3 text-2xl">•</span>
                        <span className="text-card-foreground">Zero taxas ocultas</span>
                    </li>
                    <li className="flex items-start text-lg">
                        <span className="text-secondary font-bold mr-3 text-2xl">•</span>
                        <span className="text-card-foreground">Comunicação direta e constante</span>
                    </li>
                </ul>
                <p className="mt-6 text-muted-foreground italic">
                    Acreditamos que a confiança é o alicerce de qualquer construção duradoura — e nos comprometemos a honrá-la em todos os processos.
                </p>
            </section>

            {/* Pillar 3 & 4 (Combined for layout) */}
            <div className="grid md:grid-cols-2 gap-8 pt-8">
                {/* Pillar 3: Valorização das Pessoas */}
                <section className="mb-8 p-6 bg-card rounded-xl shadow-lg border-l-4 border-green-500">
                    <h3 className="text-xl font-bold text-primary mb-4">
                        3. Valorização da Mobilidade e das Pessoas
                    </h3>
                    <p className="text-card-foreground mb-4 font-medium">
                        Tecnologia conecta, mas são as pessoas que transformam.
                    </p>
                    <p className="text-muted-foreground mb-4">
                        Nossa política reconhece o papel essencial dos motoristas e parceiros, garantindo:
                    </p>
                    <ul className="list-disc ml-5 space-y-1 text-card-foreground">
                        <li>Remuneração justa</li>
                        <li>Respeito ao tempo de trabalho</li>
                        <li>Recursos que facilitam a rotina</li>
                        <li>Oportunidades de crescimento dentro do ecossistema</li>
                    </ul>
                </section>

                {/* Pillar 4: Acessibilidade e Inclusão */}
                <section className="mb-8 p-6 bg-card rounded-xl shadow-lg border-l-4 border-secondary">
                    <h3 className="text-xl font-bold text-primary mb-4">
                        4. Acessibilidade e Inclusão
                    </h3>
                    <p className="text-card-foreground mb-4 font-medium">
                        Somos movidos pelo compromisso de democratizar o acesso à tecnologia e às oportunidades.
                    </p>
                    <p className="text-muted-foreground mb-4">
                        Isso significa:
                    </p>
                    <ul className="list-disc ml-5 space-y-1 text-card-foreground">
                        <li>Plataformas intuitivas</li>
                        <li>Custos acessíveis</li>
                        <li>Suporte humanizado</li>
                        <li>Soluções pensadas para todos os perfis</li>
                    </ul>
                </section>
            </div>

            {/* Pillar 5: Inovação Responsável */}
            <section className="mb-12 pt-8">
                <h3 className="text-2xl sm:text-3xl font-bold text-primary mb-6 border-l-4 border-green-500 pl-4">
                    5. Inovação Responsável
                </h3>
                <p className="text-muted-foreground mb-6">
                    Não buscamos apenas inovar — buscamos inovar com propósito. Todo desenvolvimento passa por critérios rigorosos de:
                </p>
                <div className="flex flex-wrap gap-4">
                    <span className="inline-block bg-primary text-primary-foreground px-4 py-2 rounded-full font-medium shadow-md">Utilidade real</span>
                    <span className="inline-block bg-primary text-primary-foreground px-4 py-2 rounded-full font-medium shadow-md">Escalabilidade</span>
                    <span className="inline-block bg-primary text-primary-foreground px-4 py-2 rounded-full font-medium shadow-md">Sustentabilidade</span>
                    <span className="inline-block bg-primary text-primary-foreground px-4 py-2 rounded-full font-medium shadow-md">Segurança de dados</span>
                </div>
                <p className="mt-6 text-muted-foreground italic">
                    Nossa responsabilidade é entregar tecnologia que funcione hoje e continue relevante amanhã.
                </p>
            </section>
            
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
