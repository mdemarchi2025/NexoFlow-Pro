
'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, Save, Award, DollarSign, Percent, Clock, Unlock } from 'lucide-react';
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
import { useFirestore, errorEmitter, FirestorePermissionError } from "@/firebase";
import { useEffect, useMemo, useState } from "react";
import { doc, setDoc, writeBatch, getDocs, collection } from "firebase/firestore";

const planSchema = z.object({
  percentual_repasse: z.coerce.number().min(0).max(100),
  valor_mensal: z.coerce.number().min(0),
  horas_minimas: z.coerce.number().min(0),
  valor_por_hora: z.coerce.number().min(0).optional(),
  horas_para_desbloqueio: z.coerce.number().min(0).optional(),
});

const allPlansSchema = z.object({
  free: planSchema,
  prata: planSchema,
  ouro: planSchema,
  premium: planSchema,
});

type AllPlansFormValues = z.infer<typeof allPlansSchema>;

const defaultPlanValues = {
    free: { nome_plano: 'Free', valor_por_hora: 10.00, horas_para_desbloqueio: 5000, percentual_repasse: 0, valor_mensal: 0, horas_minimas: 0 },
    prata: { nome_plano: 'Prata', percentual_repasse: 50, valor_mensal: 39.90, horas_minimas: 120 },
    ouro: { nome_plano: 'Ouro', percentual_repasse: 70, valor_mensal: 59.90, horas_minimas: 180 },
    premium: { nome_plano: 'Premium', percentual_repasse: 90, valor_mensal: 199.90, horas_minimas: 240 },
};

export default function AdminDriverPlansPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const form = useForm<AllPlansFormValues>({
    resolver: zodResolver(allPlansSchema),
    defaultValues: {
      free: { valor_por_hora: 10, horas_para_desbloqueio: 5000, percentual_repasse: 0, valor_mensal: 0, horas_minimas: 0 },
      prata: { percentual_repasse: 50, valor_mensal: 39.9, horas_minimas: 120 },
      ouro: { percentual_repasse: 70, valor_mensal: 59.9, horas_minimas: 180 },
      premium: { percentual_repasse: 90, valor_mensal: 199.9, horas_minimas: 240 },
    },
  });

  useEffect(() => {
    if (!firestore) return;
    const fetchPlans = async () => {
        try {
            const plansSnap = await getDocs(collection(firestore, "planos_motorista"));
            if (!plansSnap.empty) {
                const data: any = {};
                plansSnap.forEach(doc => { data[doc.id] = doc.data(); });
                form.reset(data);
            }
        } catch (error) { console.error("Erro ao carregar planos:", error); }
        finally { setIsLoadingData(false); }
    };
    fetchPlans();
  }, [firestore, form]);

  async function onSubmit(values: AllPlansFormValues) {
    if (!firestore) return;
    setIsSubmitting(true);
    const batch = writeBatch(firestore);
    try {
      Object.entries(values).forEach(([id, planValues]) => {
        const docRef = doc(firestore, "planos_motorista", id);
        batch.set(docRef, { id_plano: id, nome_plano: defaultPlanValues[id as keyof typeof defaultPlanValues].nome_plano, ...planValues }, { merge: true });
      });
      await batch.commit();
      toast({ title: "Configurações Atualizadas!" });
    } catch (serverError: any) {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'planos_motorista', operation: 'write', requestResourceData: values }));
    } finally { setIsSubmitting(false); }
  }
  
  if (isLoadingData) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card><CardHeader><CardTitle>Planos de Monetização</CardTitle><CardDescription>Defina as regras de repasse e metas para motoristas.</CardDescription></CardHeader></Card>
        
        <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Award/> Plano Free</CardTitle></CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
                <FormField name="free.valor_por_hora" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>Valor por Hora (R$)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl></FormItem>
                )}/>
                <FormField name="free.horas_para_desbloqueio" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>Horas para Desbloqueio</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                )}/>
            </CardContent>
        </Card>

        {['prata', 'ouro', 'premium'].map((name) => (
            <Card key={name}>
                <CardHeader><CardTitle className="capitalize">{name}</CardTitle></CardHeader>
                <CardContent className="grid md:grid-cols-3 gap-4">
                    <FormField name={`${name}.percentual_repasse` as any} control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>% de Repasse</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                    )}/>
                    <FormField name={`${name}.valor_mensal` as any} control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Mensalidade (R$)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl></FormItem>
                    )}/>
                    <FormField name={`${name}.horas_minimas` as any} control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Horas Mínimas/Mês</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                    )}/>
                </CardContent>
            </Card>
        ))}

        <div className="flex justify-end"><Button type="submit" disabled={isSubmitting}>{isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Salvar Planos</Button></div>
      </form>
    </Form>
  );
}
