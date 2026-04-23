'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";
import { doc, collection, writeBatch } from 'firebase/firestore';
import { Loader2, Save, PlusCircle, Trash2, SlidersHorizontal, Shield, HelpCircle } from 'lucide-react';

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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, errorEmitter, FirestorePermissionError } from "@/firebase";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";


// Schemas para as sub-partes da regra
const conditionSchema = z.object({
  campo_alvo: z.string().min(1, "Campo alvo é obrigatório."),
  operador: z.enum([">", "<", "=", "!=", "IN", "BETWEEN"]),
  valor: z.string().min(1, "Valor é obrigatório."),
});

const actionSchema = z.object({
  tipo_acao: z.enum(["bloquear", "pausar_contagem", "suspender", "bonificar", "notificar", "impedir", "permitir"]),
  parametro_resultado: z.string().optional(),
});

const scopeSchema = z.object({
  tipo_escopo: z.enum(["cidade", "estado", "pais", "perfil", "campanha", "global"]),
  id_referencia: z.string().min(1, "ID de referência é obrigatório (use 'GLOBAL' para escopo global)."),
});

// Schema principal para o formulário do motor de regras
const ruleEngineSchema = z.object({
  nome_regra: z.string().min(3, "O nome da regra é obrigatório."),
  descricao: z.string().optional(),
  tipo_regra: z.enum(["operacional", "comercial", "seguranca", "antifraude", "territorial", "administrativa"]),
  modulo: z.enum(["sessao", "campanha", "anunciante", "engajamento", "staff", "financeiro"]),
  ativa: z.boolean().default(true),
  prioridade: z.coerce.number().int().min(0).default(0),
  conditions: z.array(conditionSchema).min(1, "Adicione pelo menos uma condição."),
  actions: z.array(actionSchema).min(1, "Adicione pelo menos uma ação."),
  scopes: z.array(scopeSchema).min(1, "Adicione pelo menos um escopo."),
});

type RuleEngineFormValues = z.infer<typeof ruleEngineSchema>;

// Componente para o ícone de ajuda com tooltip
const HelpTooltip = ({ content }: { content: string }) => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
      </TooltipTrigger>
      <TooltipContent>
        <p className="max-w-xs">{content}</p>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);


export default function RuleEnginePage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<RuleEngineFormValues>({
    resolver: zodResolver(ruleEngineSchema),
    defaultValues: {
      nome_regra: '',
      descricao: '',
      ativa: true,
      prioridade: 10,
      conditions: [],
      actions: [],
      scopes: [],
    },
  });

  const { fields: conditionFields, append: appendCondition, remove: removeCondition } = useFieldArray({ control: form.control, name: "conditions" });
  const { fields: actionFields, append: appendAction, remove: removeAction } = useFieldArray({ control: form.control, name: "actions" });
  const { fields: scopeFields, append: appendScope, remove: removeScope } = useFieldArray({ control: form.control, name: "scopes" });

  async function onSubmit(values: RuleEngineFormValues) {
    if (!firestore) {
        toast({ variant: "destructive", title: "Erro de Conexão", description: "O serviço do Firestore não está disponível." });
        return;
    }
    setIsSubmitting(true);

    const batch = writeBatch(firestore);

    try {
        const ruleDocRef = doc(collection(firestore, 'regras'));
        const ruleData = {
            id_regra: ruleDocRef.id,
            nome_regra: values.nome_regra,
            descricao: values.descricao,
            tipo_regra: values.tipo_regra,
            modulo: values.modulo,
            ativa: values.ativa,
            prioridade: values.prioridade,
        };
        batch.set(ruleDocRef, ruleData);

        values.conditions.forEach(condition => {
            const conditionDocRef = doc(collection(firestore, `regras/${ruleDocRef.id}/condicoes`));
            batch.set(conditionDocRef, { id_condicao: conditionDocRef.id, id_regra: ruleDocRef.id, ...condition });
        });

        values.actions.forEach(action => {
            const actionDocRef = doc(collection(firestore, `regras/${ruleDocRef.id}/acoes`));
            batch.set(actionDocRef, { id_acao: actionDocRef.id, id_regra: ruleDocRef.id, ...action });
        });

        values.scopes.forEach(scope => {
            const scopeDocRef = doc(collection(firestore, `regras/${ruleDocRef.id}/escopo`));
            batch.set(scopeDocRef, { id_escopo: scopeDocRef.id, id_regra: ruleDocRef.id, ...scope });
        });
        
        await batch.commit();

        toast({ title: "Regra Criada!", description: "A nova regra de negócio foi salva e está ativa." });
        form.reset();

    } catch (serverError: any) {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: 'regras',
            operation: 'create',
            requestResourceData: values,
        }));
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
                <SlidersHorizontal className="h-8 w-8 text-primary"/>
                <div>
                    <CardTitle>Motor de Regras Dinâmico</CardTitle>
                    <CardDescription>Crie e gerencie as regras de negócio da plataforma sem a necessidade de novo código.</CardDescription>
                </div>
            </div>
          </CardHeader>
        </Card>

        {/* Definição da Regra Principal */}
        <Card>
            <CardHeader>
                <CardTitle>1. Definição da Regra</CardTitle>
                <CardDescription>Informações básicas que identificam e categorizam a regra.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <FormField name="nome_regra" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>Nome da Regra</FormLabel><FormControl><Input placeholder="Ex: Suspender Anunciante Inativo" {...field} /></FormControl><FormMessage /></FormItem>
                )}/>
                <FormField name="descricao" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>Descrição</FormLabel><FormControl><Textarea placeholder="Descreva o que esta regra faz e seu objetivo." {...field} /></FormControl><FormMessage /></FormItem>
                )}/>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField name="tipo_regra" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Tipo</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione o tipo..." /></SelectTrigger></FormControl><SelectContent>
                           {["operacional", "comercial", "seguranca", "antifraude", "territorial", "administrativa"].map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
                        </SelectContent></Select><FormMessage /></FormItem>
                    )}/>
                     <FormField name="modulo" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Módulo</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione o módulo afetado..." /></SelectTrigger></FormControl><SelectContent>
                           {["sessao", "campanha", "anunciante", "engajamento", "staff", "financeiro"].map(m => <SelectItem key={m} value={m} className="capitalize">{m}</SelectItem>)}
                        </SelectContent></Select><FormMessage /></FormItem>
                    )}/>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField name="prioridade" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Prioridade</FormLabel><FormControl><Input type="number" placeholder="10" {...field} /></FormControl><FormDescription>Menor número = maior prioridade.</FormDescription><FormMessage /></FormItem>
                    )}/>
                    <FormField name="ativa" control={form.control} render={({ field }) => (
                        <FormItem className="flex flex-col rounded-lg border p-3">
                            <FormLabel>Regra Ativa</FormLabel>
                            <FormDescription>Se desativado, a regra não será executada.</FormDescription>
                            <FormControl><Switch className="mt-2" checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                        </FormItem>
                    )}/>
                 </div>
            </CardContent>
        </Card>
        
        {/* Condições (IF) */}
        <Card>
            <CardHeader><CardTitle>2. Condições (SE...)</CardTitle><CardDescription>Defina as condições que devem ser verdadeiras para a regra ser acionada.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
                {conditionFields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end p-3 border rounded-md">
                        <FormField name={`conditions.${index}.campo_alvo`} control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Campo</FormLabel><FormControl><Input placeholder="Ex: usuario.status" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField name={`conditions.${index}.operador`} control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Operador</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent>
                                {['>', '<', '=', '!=', 'IN', 'BETWEEN'].map(op => <SelectItem key={op} value={op}>{op}</SelectItem>)}
                            </SelectContent></Select><FormMessage /></FormItem>
                        )}/>
                         <FormField name={`conditions.${index}.valor`} control={form.control} render={({ field }) => (
                            <FormItem className="col-span-2 md:col-span-1"><FormLabel>Valor</FormLabel><FormControl><Input placeholder="Ex: 'inativo' ou 90" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeCondition(index)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                    </div>
                ))}
                <Button type="button" variant="outline" onClick={() => appendCondition({ campo_alvo: '', operador: '=', valor: '' })}><PlusCircle className="mr-2 h-4 w-4" /> Adicionar Condição</Button>
            </CardContent>
        </Card>
        
        {/* Ações (THEN) */}
         <Card>
            <CardHeader><CardTitle>3. Ações (ENTÃO...)</CardTitle><CardDescription>Defina as ações a serem executadas se as condições forem atendidas.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
                {actionFields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end p-3 border rounded-md">
                         <FormField name={`actions.${index}.tipo_acao`} control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Ação</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione a ação..."/></SelectTrigger></FormControl><SelectContent>
                                {["bloquear", "pausar_contagem", "suspender", "bonificar", "notificar", "impedir", "permitir"].map(ac => <SelectItem key={ac} value={ac} className="capitalize">{ac}</SelectItem>)}
                            </SelectContent></Select><FormMessage /></FormItem>
                        )}/>
                         <FormField name={`actions.${index}.parametro_resultado`} control={form.control} render={({ field }) => (
                            <FormItem><FormLabel className="flex items-center gap-1">Parâmetro <HelpTooltip content="Valor ou alvo da ação. Ex: '100' para bonificar, ou o e-mail para notificar."/></FormLabel><FormControl><Input placeholder="Ex: 100 (pontos)" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeAction(index)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                    </div>
                ))}
                <Button type="button" variant="outline" onClick={() => appendAction({ tipo_acao: 'notificar' })}><PlusCircle className="mr-2 h-4 w-4" /> Adicionar Ação</Button>
            </CardContent>
        </Card>

        {/* Escopo (WHERE) */}
        <Card>
            <CardHeader><CardTitle>4. Escopo de Aplicação (ONDE...)</CardTitle><CardDescription>Defina onde ou para quem esta regra se aplica.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
                {scopeFields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end p-3 border rounded-md">
                         <FormField name={`scopes.${index}.tipo_escopo`} control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Tipo de Escopo</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione o escopo..."/></SelectTrigger></FormControl><SelectContent>
                                {["cidade", "estado", "pais", "perfil", "campanha", "global"].map(sc => <SelectItem key={sc} value={sc} className="capitalize">{sc}</SelectItem>)}
                            </SelectContent></Select><FormMessage /></FormItem>
                        )}/>
                         <FormField name={`scopes.${index}.id_referencia`} control={form.control} render={({ field }) => (
                            <FormItem><FormLabel className="flex items-center gap-1">ID da Referência <HelpTooltip content="ID da cidade, perfil, etc. Use 'GLOBAL' para escopo global."/></FormLabel><FormControl><Input placeholder="Ex: 'SP' ou 'GLOBAL'" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeScope(index)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                    </div>
                ))}
                <Button type="button" variant="outline" onClick={() => appendScope({ tipo_escopo: 'global', id_referencia: 'GLOBAL' })}><PlusCircle className="mr-2 h-4 w-4" /> Adicionar Escopo</Button>
            </CardContent>
        </Card>

        <div className="flex justify-end pt-4">
            <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Salvar e Ativar Regra
            </Button>
        </div>
      </form>
    </Form>
  );
}
