
'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, DollarSign, Save, SlidersHorizontal, BarChart, QrCode, Ticket, Clock } from 'lucide-react';
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useDoc, errorEmitter, FirestorePermissionError } from "@/firebase";
import { useEffect, useMemo, useState } from "react";
import { doc, setDoc } from "firebase/firestore";

const campaignPricingSchema = z.object({
  cpmBase: z.coerce.number().min(0, "O valor deve ser positivo."),
  
  segmentationMultipliers: z.object({
    radius: z.coerce.number().min(0, "O valor deve ser positivo."),
    polygon: z.coerce.number().min(0, "O valor deve ser positivo."),
    adminArea: z.coerce.number().min(0, "O valor deve ser positivo."),
  }),

  priorityMultipliers: z.object({
    normal: z.coerce.number().min(0, "O valor deve ser positivo."),
    optimized: z.coerce.number().min(0, "O valor deve ser positivo."),
    scalable: z.coerce.number().min(0, "O valor deve ser positivo."),
  }),

  reachProjection: z.object({
      impressionsPerDollar: z.coerce.number().min(0, "O valor deve ser positivo."),
  }),

  voucherSettings: z.object({
      baseCost: z.coerce.number().min(0, "O valor deve ser positivo."),
  }),
  qrCodeSettings: z.object({
      baseCost: z.coerce.number().min(0, "O valor deve ser positivo."),
  }),
  durationSettings: z.object({
      costPerSecondMultiplier: z.coerce.number().min(0, "O valor deve ser positivo."),
  }),
});

export type CampaignPricingFormValues = z.infer<typeof campaignPricingSchema>;

const defaultPricingValues: CampaignPricingFormValues = {
    cpmBase: 10.0,
    segmentationMultipliers: {
        radius: 1.5,
        polygon: 1.2,
        adminArea: 1.0,
    },
    priorityMultipliers: {
        normal: 1.0,
        optimized: 1.25,
        scalable: 1.8,
    },
    reachProjection: {
        impressionsPerDollar: 100,
    },
    voucherSettings: {
        baseCost: 0.50,
    },
    qrCodeSettings: {
        baseCost: 0.25,
    },
    durationSettings: {
        costPerSecondMultiplier: 1.1,
    }
};

export default function AdminCampaignPricingPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pricingDocRef = useMemo(() => {
      if (!firestore) return null;
      return doc(firestore, "campaign_settings", "pricing");
  }, [firestore]);

  const { data: pricingData, isLoading: isDataLoading } = useDoc<CampaignPricingFormValues>(pricingDocRef);

  const form = useForm<CampaignPricingFormValues>({
    resolver: zodResolver(campaignPricingSchema),
    defaultValues: defaultPricingValues,
  });
  
  useEffect(() => {
    if (isDataLoading) return; // Aguarda o carregamento inicial

    if (pricingData) {
      // Se existem dados, preenche o formulário com eles.
      form.reset(pricingData);
    } else {
      // Se NÃO existem dados (primeiro acesso), salva os valores padrão no Firestore.
      console.log("[PricingAdmin] Nenhum documento de preço encontrado. Criando um com valores padrão...");
      onSubmit(defaultPricingValues, true); // O segundo parâmetro evita o toast de sucesso para esta ação automática.
    }
  }, [pricingData, isDataLoading, form]);


  async function onSubmit(values: CampaignPricingFormValues, isInitialSetup = false) {
    if (!pricingDocRef) return;
    setIsSubmitting(true);

    setDoc(pricingDocRef, values)
        .then(() => {
            if (!isInitialSetup) {
              toast({
                  title: "Configurações Salvas!",
                  description: "As novas regras de precificação foram salvas com sucesso.",
              });
            }
        })
        .catch(serverError => {
            const contextualError = new FirestorePermissionError({
                path: pricingDocRef.path,
                operation: 'update',
                requestResourceData: values,
            });
            errorEmitter.emit('permission-error', contextualError);
        })
        .finally(() => {
            setIsSubmitting(false);
        });
  }
  
  if (isDataLoading) {
      return (
          <div className="flex h-64 w-full items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
      );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => onSubmit(data, false))} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Precificação Global de Campanhas</CardTitle>
            <CardDescription>
              Defina os valores e multiplicadores que afetam o custo de todas as campanhas de mídia na plataforma.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField name="cpmBase" control={form.control} render={({ field }) => (
                <FormItem>
                    <FormLabel>Custo Por Mil Impressões (CPM) Base</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input type="number" step="0.01" placeholder="10.00" className="pl-8" {...field} />
                        </div>
                    </FormControl>
                    <FormDescription>
                        Este é o valor inicial para calcular o custo de mil impressões (baseado em uma mídia de 15s).
                    </FormDescription>
                    <FormMessage />
                </FormItem>
            )}/>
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
                <FormField name="segmentationMultipliers.radius" control={form.control} render={({ field }) => (
                    <FormItem>
                        <FormLabel>Raio Fixo (Micro-Targeting)</FormLabel>
                        <FormControl><Input type="number" step="0.1" placeholder="1.5" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <FormField name="segmentationMultipliers.polygon" control={form.control} render={({ field }) => (
                    <FormItem>
                        <FormLabel>Polígono Customizado</FormLabel>
                        <FormControl><Input type="number" step="0.1" placeholder="1.2" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                 <FormField name="segmentationMultipliers.adminArea" control={form.control} render={({ field }) => (
                    <FormItem>
                        <FormLabel>Área Administrativa (Amplo)</FormLabel>
                        <FormControl><Input type="number" step="0.1" placeholder="1.0" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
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
                 <FormField name="durationSettings.costPerSecondMultiplier" control={form.control} render={({ field }) => (
                    <FormItem>
                        <FormLabel>Multiplicador por Segundo Adicional</FormLabel>
                        <FormControl>
                            <div className="relative">
                                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input type="number" step="0.01" placeholder="1.1" className="pl-8" {...field} />
                            </div>
                        </FormControl>
                        <FormDescription>
                            Fator aplicado para cada segundo além dos 15s base.
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                )}/>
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
            <FormField name="priorityMultipliers.normal" control={form.control} render={({ field }) => (
                <FormItem>
                    <FormLabel>Normal</FormLabel>
                    <FormControl><Input type="number" step="0.1" placeholder="1.0" {...field} /></FormControl>
                     <FormDescription>Custo padrão.</FormDescription>
                    <FormMessage />
                </FormItem>
            )}/>
            <FormField name="priorityMultipliers.optimized" control={form.control} render={({ field }) => (
                <FormItem>
                    <FormLabel>Otimizada</FormLabel>
                    <FormControl><Input type="number" step="0.1" placeholder="1.25" {...field} /></FormControl>
                    <FormDescription>IA busca o melhor custo-benefício.</FormDescription>
                    <FormMessage />
                </FormItem>
            )}/>
             <FormField name="priorityMultipliers.scalable" control={form.control} render={({ field }) => (
                <FormItem>
                    <FormLabel>Escalável</FormLabel>
                    <FormControl><Input type="number" step="0.1" placeholder="1.8" {...field} /></FormControl>
                    <FormDescription>Maximiza alcance, pode aumentar o custo.</FormDescription>
                    <FormMessage />
                </FormItem>
            )}/>
          </CardContent>
        </Card>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Custos de Interação</CardTitle>
                <CardDescription>
                  Defina os custos adicionais para funcionalidades de engajamento direto.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField name="voucherSettings.baseCost" control={form.control} render={({ field }) => (
                    <FormItem>
                        <FormLabel>Custo por Voucher Emitido</FormLabel>
                        <FormControl>
                            <div className="relative">
                                <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input type="number" step="0.01" placeholder="0.50" className="pl-8" {...field} />
                            </div>
                        </FormControl>
                        <FormDescription>Valor cobrado por cada voucher que um passageiro resgata.</FormDescription>
                        <FormMessage />
                    </FormItem>
                )}/>
                 <FormField name="qrCodeSettings.baseCost" control={form.control} render={({ field }) => (
                    <FormItem>
                        <FormLabel>Custo por Scan de QR Code</FormLabel>
                        <FormControl>
                            <div className="relative">
                                <QrCode className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input type="number" step="0.01" placeholder="0.25" className="pl-8" {...field} />
                            </div>
                        </FormControl>
                         <FormDescription>Valor cobrado por cada vez que o QR code da campanha é escaneado.</FormDescription>
                        <FormMessage />
                    </FormItem>
                )}/>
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
                 <FormField name="reachProjection.impressionsPerDollar" control={form.control} render={({ field }) => (
                    <FormItem>
                        <FormLabel>Impressões por Real (R$)</FormLabel>
                        <FormControl>
                            <div className="relative">
                                <BarChart className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input type="number" step="1" placeholder="100" className="pl-8" {...field} />
                            </div>
                        </FormControl>
                        <FormDescription>
                            Usado para calcular as impressões estimadas (Orçamento * Impressões por Real).
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                )}/>
              </CardContent>
            </Card>
        </div>


        <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar Configurações de Preço
            </Button>
        </div>
      </form>
    </Form>
  );
}

    