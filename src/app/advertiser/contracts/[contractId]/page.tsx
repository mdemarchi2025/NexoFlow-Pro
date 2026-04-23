"use client";

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileCheck, ShieldCheck, Download } from "lucide-react";

export default function ContractSigningPage() {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <header className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Assinatura do Contrato</h1>
        <p className="text-slate-500">Sua mídia foi aprovada! Agora, formalize a veiculação.</p>
      </header>

      <Card className="bg-white shadow-2xl border-t-8 border-t-blue-600">
        <CardContent className="p-10 font-serif text-slate-800 leading-relaxed overflow-y-auto max-h-[500px] border-b">
          {/* Aqui entraria o texto gerado pelo template anterior */}
          <h2 className="text-center font-bold text-xl mb-6">TERMOS DE VEICULAÇÃO DE MÍDIA</h2>
          <p className="mb-4">Pelo presente instrumento, as partes acima qualificadas...</p>
          <p className="text-sm italic text-slate-500">[Conteúdo dinâmico do contrato aqui...]</p>
        </CardContent>

        <CardFooter className="bg-slate-50 p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-blue-700">
            <ShieldCheck className="w-8 h-8" />
            <div className="text-xs">
              <p className="font-bold">Assinatura Eletrônica Segura</p>
              <p>Autenticação via <strong>assinador.iti.br (GOV.BR)</strong></p>
            </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            <Button variant="outline" className="flex-1">
              <Download className="mr-2 w-4 h-4" /> Baixar Rascunho
            </Button>
            <Button className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-bold px-8">
              ASSINAR VIA GOV.BR
            </Button>
          </div>
        </CardFooter>
      </Card>

      <p className="text-center text-xs text-slate-400">
        Este documento utiliza criptografia padrão ICP-Brasil para garantir sua validade jurídica em todo o território nacional.
      </p>
    </div>
  );
}