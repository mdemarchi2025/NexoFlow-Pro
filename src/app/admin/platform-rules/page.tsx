'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, Save, Clock, UserX, Gift } from 'lucide-react';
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
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useUser, useFirestore, useDoc, errorEmitter, FirestorePermissionError } from "@/firebase";
import { useEffect, useMemo, useState } from "react";
import { doc, setDoc } from "firebase/firestore";

const platformRulesSchema = z.object({
  advertiserSuspensionDays: z.coerce.number().min(1, "O valor deve ser maior que zero."),
  driverMaxIdleSeconds: z.coerce.number().min(1, "O valor deve ser maior que zero."),
  staffMaxIdleMinutes: z.coerce.number().min(1, "O valor deve ser maior que zero."),
  passengerReferralBonusPoints: z.coerce.number().min(0, "O valor deve ser positivo.").int("Use um número inteiro."),
  driverReferralBonusPoints: z.coerce.number().min(0, "O valor deve ser positivo.").int("Use um número inteiro."),
  auditJustification: z.string().min(10, "A justificativa deve ter pelo menos 10 caracteres."),
});

export type PlatformRulesFormValues = z.infer<typeof platformRulesSchema>;

// Valores padrão para o formulário e para a criação inicial no DB.
const defaultRulesValues = {
    advertiserSuspensionDays: 90,
    driverMaxIdleSeconds: 20,
    staffMaxIdleMinutes: 15,
    passengerReferralBonusPoints: 100,
    driverReferralBonusPoints: 200,
};

// Valores padrão para o formulário, incluindo o campo de justificativa.
const formDefaultValues = {
    ...defaultRulesValues,
    auditJustification: '',
}

export default function AdminPlatformRulesPage() {
  const { toast } = useToast();
  const { user, profile, isUserLoading: isUserLoading } = useUser();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const rulesDocRef = useMemo(() => {
      if (!firestore) return null;
      return doc(firestore, "platform_settings", "rules");
  }, [firestore]);

  const { data: rulesData, isLoading: isDataLoading } = useDoc<PlatformRulesFormValues>(rulesDocRef);

  const form = useForm<PlatformRulesFormValues>({
    resolver: zodResolver(platformRulesSchema),
    defaultValues: formDefaultValues,
  });
  
  useEffect(() => {
    if (isDataLoading || isUserLoading) return; 

    if (rulesData) {
      form.reset({
        ...rulesData,
        auditJustification: '', // Sempre limpa a justificativa no carregamento.
      });
    } else {
      console.log("[PlatformRules] Nenhum documento de regras encontrado. Criando um com valores padrão...");
      // Na configuração inicial, não há justificativa.
      const initialValues = { ...defaultRulesValues, auditJustification: "Configuração inicial da plataforma." }
      onSubmit(initialValues, true); 
    }
  }, [rulesData, isDataLoading, isUserLoading, form]);


  async function onSubmit(values: PlatformRulesFormValues, isInitialSetup = false) {
    if (!rulesDocRef || !profile) {
        toast({ variant: "destructive", title: "Erro de permissão", description: "Perfil de administrador não encontrado." });
        return;
    }
    setIsSubmitting(true);

    const { auditJustification, ...rulesToSave } = values;

    const dataToSave = {
        ...rulesToSave,
        lastAudit: {
            justification: auditJustification,
            adminId: profile.id,
            adminName: `${profile.firstName} ${profile.lastName}`,
            timestamp: new Date().toISOString(),
        }
    }

    setDoc(rulesDocRef, dataToSave, { merge: true })
        .then(() => {
            if (!isInitialSetup) {
              toast({
                  title: "Regras Salvas!",
                  description: "As regras da plataforma foram atualizadas com sucesso.",
              });
              form.reset({ ...values, auditJustification: '' });
            }
        })
        .catch(serverError => {
            const contextualError = new FirestorePermissionError({
                path: rulesDocRef.path,
                operation: 'update',
                requestResourceData: dataToSave,
            });
            errorEmitter.emit('permission-error', contextualError);
        })
        .finally(() => {
            setIsSubmitting(false);
        });
  }
  
  if (isDataLoading || isUserLoading) {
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
            <CardTitle>Regras Globais da Plataforma</CardTitle>
            <CardDescription>
              Defina os parâmetros centrais que governam o comportamento do ecossistema NexoFlow.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <FormField name="advertiserSuspensionDays" control={form.control} render={({ field }) => (
                <FormItem>
                    <FormLabel>Dias para Suspensão de Anunciante</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <UserX className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input type="number" placeholder="90" className="pl-8" {...field} />
                        </div>
                    </FormControl>
                    <FormDescription>
                        Número de dias consecutivos sem uma campanha ativa antes que a conta de um anunciante seja automaticamente suspensa.
                    </FormDescription>
                    <FormMessage />
                </FormItem>
            )}/>
             <FormField name="driverMaxIdleSeconds" control={form.control} render={({ field }) => (
                <FormItem>
                    <FormLabel>Tempo Máximo Parado (Motorista)</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input type="number" placeholder="20" className="pl-8" {...field} />
                        </div>
                    </FormControl>
                    <FormDescription>
                        Número de segundos que o veículo pode ficar parado antes que a contagem de "tempo válido para remuneração" seja pausada.
                    </FormDescription>
                    <FormMessage />
                </FormItem>
            )}/>
             <FormField name="staffMaxIdleMinutes" control={form.control} render={({ field }) => (
                <FormItem>
                    <FormLabel>Tempo Máximo de Inatividade (Staff/Admin)</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input type="number" placeholder="15" className="pl-8" {...field} />
                        </div>
                    </FormControl>
                    <FormDescription>
                        Número de minutos sem atividade antes que uma sessão administrativa seja considerada "inativa" para fins de auditoria de produtividade.
                    </FormDescription>
                    <FormMessage />
                </FormItem>
            )}/>
          </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Bônus de Indicação</CardTitle>
                <CardDescription>Configure as recompensas por trazer novos usuários para a plataforma.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField name="passengerReferralBonusPoints" control={form.control} render={({ field }) => (
                    <FormItem>
                        <FormLabel>Bônus Indicação (Passageiro)</FormLabel>
                        <FormControl>
                             <div className="relative">
                                <Gift className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input type="number" placeholder="100" className="pl-8" {...field} />
                            </div>
                        </FormControl>
                        <FormDescription>Pontos ganhos por indicar um novo passageiro.</FormDescription>
                        <FormMessage />
                    </FormItem>
                )}/>
                 <FormField name="driverReferralBonusPoints" control={form.control} render={({ field }) => (
                    <FormItem>
                        <FormLabel>Bônus Indicação (Motorista)</FormLabel>
                        <FormControl>
                            <div className="relative">
                                <Gift className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input type="number" placeholder="200" className="pl-8" {...field} />
                            </div>
                        </FormControl>
                        <FormDescription>Pontos ganhos por indicar um novo motorista.</FormDescription>
                        <FormMessage />
                    </FormItem>
                )}/>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Justificativa da Alteração</CardTitle>
                <CardDescription>Descreva brevemente o motivo da alteração das regras. Este campo é obrigatório para auditoria.</CardDescription>
            </CardHeader>
            <CardContent>
                <FormField
                    control={form.control}
                    name="auditJustification"
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <Textarea
                                placeholder="Ex: 'Ajuste anual do valor da hora do plano free conforme inflação.' ou 'Aumento do bônus para campanha de aquisição de motoristas.'"
                                {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </CardContent>
        </Card>

        <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar Regras da Plataforma
            </Button>
        </div>
      </form>
    </Form>
  );
}
