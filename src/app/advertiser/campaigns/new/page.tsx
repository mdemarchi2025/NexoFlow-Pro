"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Video, Image as ImageIcon, Mic, QrCode, ArrowRight, Info } from "lucide-react";

// Simulando a tabela de preços que vem do Admin (Firestore)
const pricingFromAdmin = {
  video_30s: 150.00,
  video_15s: 80.00,
  banner_static: 50.00,
  audio_podcast: 60.00,
  qr_instant: 40.00
};

export default function NewCampaignPage() {
  const [selectedType, setSelectedType] = useState('video_30s');
  const [totalPrice, setTotalPrice] = useState(pricingFromAdmin.video_30s);

  // Atualiza o preço sempre que mudar o tipo
  useEffect(() => {
    setTotalPrice(pricingFromAdmin[selectedType as keyof typeof pricingFromAdmin]);
  }, [selectedType]);

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Nova Campanha</h1>
        <p className="text-slate-500 text-lg">Selecione o formato ideal para atingir seu público em Jacareí.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* COLUNA DA ESQUERDA: OPÇÕES */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">1. Escolha o Formato de Mídia</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup 
                defaultValue="video_30s" 
                onValueChange={(val) => setSelectedType(val)}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {/* VÍDEO 30S */}
                <Label htmlFor="v30" className="cursor-pointer">
                  <div className={`p-4 border-2 rounded-xl flex items-start gap-3 transition-all ${selectedType === 'video_30s' ? 'border-orange-500 bg-orange-50' : 'hover:bg-slate-50'}`}>
                    <RadioGroupItem value="video_30s" id="v30" className="mt-1" />
                    <div>
                      <div className="flex items-center gap-2 font-bold"><Video size={18}/> Vídeo (30s)</div>
                      <p className="text-xs text-slate-500">Máximo engajamento no feed principal.</p>
                    </div>
                  </div>
                </Label>

                {/* BANNER ESTÁTICO */}
                <Label htmlFor="banner" className="cursor-pointer">
                  <div className={`p-4 border-2 rounded-xl flex items-start gap-3 transition-all ${selectedType === 'banner_static' ? 'border-orange-500 bg-orange-50' : 'hover:bg-slate-50'}`}>
                    <RadioGroupItem value="banner_static" id="banner" className="mt-1" />
                    <div>
                      <div className="flex items-center gap-2 font-bold"><ImageIcon size={18}/> Banner Estático</div>
                      <p className="text-xs text-slate-500">Ideal para ofertas rápidas e cupons.</p>
                    </div>
                  </div>
                </Label>

                {/* ÁUDIO / PODCAST */}
                <Label htmlFor="audio" className="cursor-pointer">
                  <div className={`p-4 border-2 rounded-xl flex items-start gap-3 transition-all ${selectedType === 'audio_podcast' ? 'border-orange-500 bg-orange-50' : 'hover:bg-slate-50'}`}>
                    <RadioGroupItem value="audio_podcast" id="audio" className="mt-1" />
                    <div>
                      <div className="flex items-center gap-2 font-bold"><Mic size={18}/> Áudio / Podcast</div>
                      <p className="text-xs text-slate-500">Para ouvir durante a viagem.</p>
                    </div>
                  </div>
                </Label>

                {/* QR CODE INSTANTÂNEO */}
                <Label htmlFor="qr" className="cursor-pointer">
                  <div className={`p-4 border-2 rounded-xl flex items-start gap-3 transition-all ${selectedType === 'qr_instant' ? 'border-orange-500 bg-orange-50' : 'hover:bg-slate-50'}`}>
                    <RadioGroupItem value="qr_instant" id="qr" className="mt-1" />
                    <div>
                      <div className="flex items-center gap-2 font-bold"><QrCode size={18}/> QR Code Instantâneo</div>
                      <p className="text-xs text-slate-500">Leve o usuário direto para sua loja.</p>
                    </div>
                  </div>
                </Label>
              </RadioGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">2. Configuração de Exibição</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label>Nome Interno da Campanha</Label>
                <input className="w-full p-2 border rounded-md" placeholder="Ex: Ofertas de Natal 2026" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="grid gap-2">
                    <Label>Data de Início</Label>
                    <input type="date" className="p-2 border rounded-md" />
                 </div>
                 <div className="grid gap-2">
                    <Label>Duração (Dias)</Label>
                    <input type="number" min="1" className="p-2 border rounded-md" placeholder="7" />
                 </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* COLUNA DA DIREITA: RESUMO E PAGAMENTO */}
        <div className="space-y-6">
          <Card className="sticky top-6 border-l-4 border-l-orange-500 shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg">Resumo do Investimento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span>Custo por dia:</span>
                <span className="font-semibold text-slate-700">R$ {totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Taxa de plataforma:</span>
                <span className="text-green-600 font-bold">GRÁTIS</span>
              </div>
              <hr />
              <div className="flex justify-between items-end">
                <span className="text-slate-500">Total Previsto:</span>
                <span className="text-3xl font-black text-orange-600">R$ {totalPrice.toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button className="w-full bg-orange-600 hover:bg-orange-700 h-12 text-lg font-bold">
                PRÓXIMO: UPLOAD <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <div className="flex items-center gap-2 text-[10px] text-slate-400">
                <Info size={12} />
                O valor final será calculado com base nos dias de exibição.
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}