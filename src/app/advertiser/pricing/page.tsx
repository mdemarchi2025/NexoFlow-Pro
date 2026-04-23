// User Provedor. Página de consulta de precificação para o anunciante.
'use client';

import { useMemo, useState } from 'react';
import { useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2, DollarSign, Target, PlusCircle, AlertTriangle, Clock, QrCode, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

// Definição do tipo para os dados de precificação, espelhando a estrutura do Firestore.
interface CampaignPricingData {
  cpmBase: number;
  segmentationMultipliers: {
    radius: number;
    polygon: number;
    adminArea: number;
  };
  priorityMultipliers: {
    normal: number;
    optimized: number;
    scalable: number;
  };
  reachProjection: {
    impressionsPerDollar: number;
  };
  durationSettings?: {
    costPerSecondMultiplier: number;
  };
  voucherSettings?: {
    baseCost: number;
  };
  qrCodeSettings?: {
    baseCost: number;
  };
}

/**
 * Página de Precificação do Anunciante.
 * 
 * Este componente de cliente consulta e exibe as regras de precificação globais
 * definidas pelo administrador. É uma página de apenas leitura que ajuda o anunciante
 * a entender os custos antes de criar uma nova campanha.
 */
export default function AdvertiserPricingPage() {
  const firestore = useFirestore();

  // Memoiza a referência do documento para evitar recriações desnecessárias.
  // Isso é crucial para o hook `useDoc` funcionar corretamente.
  const pricingDocRef = useMemo(() => {
    if (!firestore) return null;
    return doc(firestore, "campaign_settings", "pricing");
  }, [firestore]);

  // Usa o hook `useDoc` para buscar os dados em tempo real do documento de precificação.
  const { data: pricingData, isLoading, error } = useDoc<CampaignPricingData>(pricingDocRef);

  // Exibe um loader enquanto os dados estão sendo carregados.
  if (isLoading) {
    return (
      <div className="flex h-64 w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Exibe uma mensagem de erro se os dados não puderem ser carregados.
  if (error || !pricingData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-destructive" />
            Regras de Preço Indisponíveis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>
            Não foi possível carregar as regras de precificação no momento. Isso pode ocorrer porque o administrador ainda não as configurou. Por favor, contate o administrador da plataforma ou tente novamente mais tarde.
          </CardDescription>
          {error && <p className="text-xs text-destructive mt-4">Detalhe do erro: {error.message}</p>}
        </CardContent>
      </Card>
    );
  }

  // Renderiza os cards de precificação com os dados carregados.
  return (
    <div className="space-y-8">
        <Card>
          <CardHeader>
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <CardTitle>Precificação de Campanhas</CardTitle>
                    <CardDescription>
                    Consulte os valores e multiplicadores que afetam o custo das campanhas de mídia.
                    </CardDescription>
                </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
             <div className="space-y-2">
                <Label htmlFor="cpmBase">Custo Por Mil Impressões (CPM) Base</Label>
                <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="cpmBase" type="number" value={pricingData.cpmBase} readOnly className="pl-8" />
                </div>
                <p className="text-sm text-muted-foreground">
                    Este é o valor inicial para calcular o custo de mil impressões (baseado em uma mídia de 15s).
                </p>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Multiplicadores de Granularidade</CardTitle>
                <CardDescription>
                  Ajusta o preço com base na precisão da segmentação geográfica.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                    <Label htmlFor="radius">Raio Fixo (Micro-Targeting)</Label>
                    <Input id="radius" type="number" value={pricingData.segmentationMultipliers.radius} readOnly />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="polygon">Polígono Customizado</Label>
                    <Input id="polygon" type="number" value={pricingData.segmentationMultipliers.polygon} readOnly />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="adminArea">Área Administrativa (Amplo)</Label>
                    <Input id="adminArea" type="number" value={pricingData.segmentationMultipliers.adminArea} readOnly />
                </div>
              </CardContent>
            </Card>

             <Card>
              <CardHeader>
                <CardTitle>Configurações de Duração</CardTitle>
                <CardDescription>
                  Define como a duração do vídeo afeta o custo final.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="costPerSecond">Multiplicador por Segundo Adicional</Label>
                    <div className="relative">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="costPerSecond" type="number" value={pricingData.durationSettings?.costPerSecondMultiplier || 0} readOnly className="pl-8" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Fator aplicado para cada segundo além dos 15s base.
                    </p>
                </div>
              </CardContent>
            </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Multiplicadores de Prioridade (Elasticidade)</CardTitle>
            <CardDescription>
              Ajusta o preço com base na prioridade de entrega definida pelo anunciante.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="space-y-2">
                <Label htmlFor="normal">Normal</Label>
                <Input id="normal" type="number" value={pricingData.priorityMultipliers.normal} readOnly />
                 <p className="text-sm text-muted-foreground">Custo padrão.</p>
            </div>
             <div className="space-y-2">
                <Label htmlFor="optimized">Otimizada</Label>
                <Input id="optimized" type="number" value={pricingData.priorityMultipliers.optimized} readOnly />
                <p className="text-sm text-muted-foreground">IA busca o melhor custo-benefício.</p>
            </div>
             <div className="space-y-2">
                <Label htmlFor="scalable">Escalável</Label>
                <Input id="scalable" type="number" value={pricingData.priorityMultipliers.scalable} readOnly />
                <p className="text-sm text-muted-foreground">Maximiza alcance, pode aumentar o custo.</p>
            </div>
          </CardContent>
        </Card>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Custos de Interação Adicional</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                   <div className="space-y-2">
                        <Label htmlFor="voucherCost">Custo por Voucher Emitido</Label>
                        <div className="relative">
                            <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input id="voucherCost" type="number" value={pricingData.voucherSettings?.baseCost || 0} readOnly className="pl-8" />
                        </div>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="qrCodeCost">Custo por Scan de QR Code</Label>
                        <div className="relative">
                            <QrCode className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input id="qrCodeCost" type="number" value={pricingData.qrCodeSettings?.baseCost || 0} readOnly className="pl-8" />
                        </div>
                    </div>
                </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Projeção de Alcance</CardTitle>
                <CardDescription>
                  Fator base para calcular o alcance estimado das campanhas.
                </CardDescription>
              </CardHeader>
              <CardContent>
                 <div className="space-y-2">
                    <Label htmlFor="impressionsPerDollar">Impressões por Real (R$)</Label>
                    <div className="relative">
                        <Target className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="impressionsPerDollar" type="number" value={pricingData.reachProjection.impressionsPerDollar} readOnly className="pl-8" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Este valor será usado para calcular as impressões estimadas (Orçamento * Impressões por Real).
                    </p>
                </div>
              </CardContent>
            </Card>
        </div>
        
        <div className="flex justify-end pt-8">
            <Button asChild size="lg">
                <Link href="/advertiser/campaigns/new">
                    <PlusCircle className="mr-2 h-4 w-4" /> Criar Nova Campanha
                </Link>
            </Button>
        </div>
  </div>
  );
}
