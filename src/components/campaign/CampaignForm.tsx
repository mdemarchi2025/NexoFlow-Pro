
'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Calendar as CalendarIcon, PlusCircle, Trash2, FileCheck, Ticket } from 'lucide-react';
import Link from "next/link";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useUser, useFirestore, useCollection, useDoc, errorEmitter, FirestorePermissionError } from "@/firebase";
import { doc, setDoc, addDoc, collection, getDoc, query, where } from 'firebase/firestore';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from 'date-fns/locale';
import GeoTargeting from "./GeoTargeting";
import { UserProfile } from "@/types/user";

// Interface para os dados de um voucher (simplificada para o select do formulário).
interface Voucher {
    id: string;
    title: string;
}

// Schema de validação Zod para o formulário de campanha.
// Define as regras de validação para cada campo do formulário.
const campaignFormSchema = z.object({
  name: z.string().min(5, { message: 'O nome da campanha é muito curto.' }),
  advertiserId: z.string().optional(), // Obrigatório apenas para admin criando campanha
  budget: z.coerce.number().min(1, 'O orçamento deve ser maior que zero.'),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  schedule: z.array(z.object({
    day: z.string(),
    startTime: z.string(),
    endTime: z.string(),
  })),
  geoTargetingAddress: z.string().optional(),
  geoTargetingRadius: z.number().optional(),
  voucherId: z.string().optional(),
}).refine(data => { // Validação customizada para garantir que a data final seja após a inicial.
    if(data.startDate && data.endDate) {
        return data.endDate > data.startDate;
    }
    return true;
}, {
    message: 'A data final deve ser posterior à data inicial.',
    path: ['endDate'], // Campo onde o erro será exibido.
});

// Extrai o tipo de dados do formulário a partir do schema Zod.
type CampaignFormValues = z.infer<typeof campaignFormSchema>;

// Propriedades que o componente do formulário de campanha aceita.
interface CampaignFormProps {
  campaignId?: string; // O ID da campanha, se estiver em modo de edição.
}


/**
 * Componente de Formulário para Criar e Editar Campanhas.
 *
 * Este componente reutilizável gerencia a lógica completa para a criação e edição
 * de campanhas. Ele usa `react-hook-form` para o gerenciamento de estado do formulário,
 * `zod` para validação, e se integra com o Firestore para persistir os dados.
 *
 * @param {CampaignFormProps} props - As propriedades do componente, incluindo `campaignId` para o modo de edição.
 */
export default function CampaignForm({ campaignId }: CampaignFormProps) {
  const { toast } = useToast();
  const { user, profile, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  
  // Determina se o formulário está em modo de edição com base na presença de `campaignId`.
  const isEditing = !!campaignId;
  
  // Estado para controlar o loader do botão de submit.
  const [isLoading, setIsLoading] = useState(false);

  // Memoiza a referência ao documento da campanha em edição.
  // Evita a recriação da referência a cada renderização.
  const campaignDocRef = useMemo(() => {
    if (!firestore || !campaignId) return null;
    return doc(firestore, 'campaigns', campaignId);
  }, [firestore, campaignId]);

  // Busca os dados da campanha existente se estiver em modo de edição.
  const { data: existingCampaign, isLoading: campaignLoading } = useDoc(campaignDocRef);

  // Busca todos os usuários (para que um admin possa selecionar um anunciante).
  const usersQuery = useMemo(() => {
    if (!firestore) return null;
    return collection(firestore, 'users');
  }, [firestore]);
  const { data: users, isLoading: usersLoading } = useCollection<UserProfile>(usersQuery);
  const advertisers = users?.filter(u => u.userType === 'advertiser');

  // Busca os vouchers associados ao anunciante da campanha.
  const vouchersQuery = useMemo(() => {
      if (!firestore || !user) return null;

      // If editing, but the campaign data isn't loaded yet, return null.
      if (isEditing && !existingCampaign) {
          return null;
      }
      
      // Now we know if isEditing is true, existingCampaign exists.
      const targetAdvertiserId = isEditing ? existingCampaign.advertiserId : user.uid;

      if (!targetAdvertiserId) return null;
      
      return query(collection(firestore, 'vouchers'), where('advertiserId', '==', targetAdvertiserId));
  }, [firestore, user, isEditing, existingCampaign]);

  const { data: vouchers, isLoading: vouchersLoading } = useCollection<Voucher>(vouchersQuery);

  // Inicializa o formulário com `react-hook-form`.
  const form = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignFormSchema),
    // `useMemo` para definir os valores padrão, especialmente útil para o modo de edição.
    defaultValues: useMemo(() => ({
        name: existingCampaign?.name || '',
        advertiserId: existingCampaign?.advertiserId || '',
        budget: existingCampaign?.budget || 0,
        startDate: existingCampaign?.startDate ? new Date(existingCampaign.startDate) : undefined,
        endDate: existingCampaign?.endDate ? new Date(existingCampaign.endDate) : undefined,
        schedule: existingCampaign?.schedule?.length > 0 ? existingCampaign.schedule.map((s: any) => ({
          day: s.day || 'todos',
          startTime: s.startTime || '09:00',
          endTime: s.endTime || '18:00',
        })) : [{ day: 'todos', startTime: '09:00', endTime: '18:00' }],
        geoTargetingAddress: existingCampaign?.geoTargetingAddress || '',
        geoTargetingRadius: existingCampaign?.geoTargetingRadius ?? 1500,
        voucherId: existingCampaign?.voucherId || '',
    }), [existingCampaign])
  });

  // Efeito para resetar (preencher) o formulário quando os dados de uma campanha existente são carregados.
  useEffect(() => {
    if (existingCampaign) {
      form.reset({
        name: existingCampaign.name || '',
        advertiserId: existingCampaign.advertiserId || '',
        budget: existingCampaign.budget || 0,
        startDate: existingCampaign.startDate ? new Date(existingCampaign.startDate) : undefined,
        endDate: existingCampaign.endDate ? new Date(existingCampaign.endDate) : undefined,
        schedule: existingCampaign.schedule?.length > 0 ? existingCampaign.schedule.map((s: any) => ({
          day: s.day || 'todos',
          startTime: s.startTime || '09:00',
          endTime: s.endTime || '18:00',
        })) : [{ day: 'todos', startTime: '09:00', endTime: '18:00' }],
        geoTargetingAddress: existingCampaign.geoTargetingAddress || '',
        geoTargetingRadius: existingCampaign.geoTargetingRadius ?? 1500,
        voucherId: existingCampaign.voucherId || '',
      });
    }
  }, [existingCampaign, form]);

  // Hook para gerenciar campos de array dinâmicos (janelas de veiculação).
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "schedule",
  });

  /**
   * Função executada ao submeter o formulário.
   * @param {CampaignFormValues} values - Os valores validados do formulário.
   */
  async function onSubmit(values: CampaignFormValues) {
    if (!firestore || !user || !profile) {
      toast({ variant: 'destructive', title: 'Erro de Autenticação' });
      return;
    }
    
    setIsLoading(true);

    // Se for uma nova campanha, busca as regras de preço para "fotografar" no momento da criação.
    let pricingSnapshot = null;
    if (!isEditing) {
        const pricingRef = doc(firestore, 'campaign_settings', 'pricing');
        try {
            const pricingSnap = await getDoc(pricingRef);
            if (pricingSnap.exists()) {
                pricingSnapshot = pricingSnap.data();
            } else {
                throw new Error("Regras de precificação globais não encontradas.");
            }
        } catch (error) {
            console.error("Erro ao buscar precificação:", error);
            toast({ variant: 'destructive', title: 'Erro Crítico de Configuração', description: 'Não foi possível carregar as regras de preço. Contate o suporte.' });
            setIsLoading(false);
            return;
        }
    }

    // Determina o ID do anunciante. Se for um admin, usa o valor selecionado; senão, usa o próprio UID.
    const advertiserId = profile.userType === 'admin' 
        ? values.advertiserId 
        : user.uid;

    if (!advertiserId) {
        toast({ variant: 'destructive', title: 'Erro de Validação', description: 'O anunciante precisa ser selecionado.' });
        setIsLoading(false);
        return;
    }
    
    // Prepara o objeto de dados final para ser salvo no Firestore.
    const dataToSave = {
      ...values,
      voucherId: values.voucherId === 'none' ? null : values.voucherId,
      advertiserId,
      budget: Number(values.budget) || 0,
      startDate: values.startDate ? values.startDate.toISOString() : null,
      endDate: values.endDate ? values.endDate.toISOString() : null,
      status: isEditing ? (existingCampaign?.status || 'draft') : 'draft',
      updatedAt: new Date().toISOString(),
      createdAt: existingCampaign?.createdAt || new Date().toISOString(),
      pricingSnapshot: isEditing ? existingCampaign.pricingSnapshot : pricingSnapshot,
    };

    try {
      let docId: string;
      let userPrefix = profile.userType === 'admin' ? 'admin' : 'advertiser';

      // LÓGICA DE CRIAÇÃO VS EDIÇÃO
      if (isEditing && campaignId) {
        docId = campaignId;
        const campaignRef = doc(firestore, 'campaigns', docId);
        await setDoc(campaignRef, dataToSave, { merge: true });
        toast({ title: 'Campanha Atualizada!', description: 'As alterações foram salvas com sucesso.' });
      } else {
        const collectionRef = collection(firestore, 'campaigns');
        const newDocRef = doc(collectionRef); 
        docId = newDocRef.id;
        await setDoc(newDocRef, { ...dataToSave, id: docId }); 
        toast({ title: 'Campanha Salva!', description: 'Agora, vamos fazer o upload da mídia.' });
      }
      
      // Redireciona para a página de upload de mídia após salvar.
      router.push(`/${userPrefix}/campaigns/${docId}/upload`);

    } catch (error: any) {
        // Em caso de erro, emite um erro contextual para depuração.
        const path = isEditing && campaignId ? `campaigns/${campaignId}` : 'campaigns';
        const operation = isEditing ? 'update' : 'create';
        
        const contextualError = new FirestorePermissionError({
            path,
            operation,
            requestResourceData: dataToSave,
        });
        errorEmitter.emit('permission-error', contextualError);
    } finally {
      setIsLoading(false);
    }
  }

  // Exibe um loader enquanto os dados da campanha ou do usuário estão sendo carregados.
  if ((isEditing && campaignLoading) || isUserLoading) {
    return (
      <div className="flex h-64 w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  // Renderização do formulário
  return (
     <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>{isEditing ? 'Editar Campanha' : 'Criar Nova Campanha'}</CardTitle>
                    <CardDescription>Preencha os detalhes para configurar sua campanha de mídia.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField name="name" control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Nome da Campanha</FormLabel><FormControl><Input placeholder="Ex: Campanha de Verão" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        
                        {profile?.userType === 'admin' ? (
                           isEditing ? (
                              <FormItem>
                                  <FormLabel>Anunciante</FormLabel>
                                  <FormControl>
                                      <Input 
                                          value={advertisers?.find(a => a.id === existingCampaign?.advertiserId)?.companyName || 'Carregando...'} 
                                          disabled 
                                      />
                                  </FormControl>
                                  <FormDescription>O anunciante não pode ser alterado após a criação.</FormDescription>
                              </FormItem>
                          ) : (
                              <FormField name="advertiserId" control={form.control} render={({ field }) => (
                                  <FormItem>
                                      <FormLabel>Anunciante</FormLabel>
                                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                                          <FormControl>
                                              <SelectTrigger disabled={usersLoading}>
                                                  <SelectValue placeholder={usersLoading ? "Carregando..." : "Selecione o anunciante"} />
                                              </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                              {advertisers?.map(adv => (
                                                  <SelectItem key={adv.id} value={adv.id}>{adv.companyName}</SelectItem>
                                              ))}
                                          </SelectContent>
                                      </Select>
                                      <FormMessage />
                                  </FormItem>
                              )}/>
                          )
                        ) : null}

                    </div>
                     <FormField name="budget" control={form.control} render={({ field }) => (
                        <FormItem><FormLabel>Orçamento Total (R$)</FormLabel><FormControl><Input type="number" placeholder="1000.00" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <Card>
                    <CardHeader><CardTitle>Período de Veiculação</CardTitle></CardHeader>
                    <CardContent className="space-y-6">
                        <FormField name="startDate" control={form.control} render={({ field }) => (
                            <FormItem className="flex flex-col">
                                <FormLabel>Data de Início</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                {field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}
                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                            </FormItem>
                        )}/>
                         <FormField name="endDate" control={form.control} render={({ field }) => (
                            <FormItem className="flex flex-col">
                                <FormLabel>Data Final</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                {field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}
                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date < (form.getValues('startDate') || new Date())} initialFocus />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                            </FormItem>
                        )}/>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Janela de Veiculação</CardTitle>
                        <CardDescription>Defina os horários em que sua campanha estará ativa.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {fields.map((item, index) => (
                            <div key={item.id} className="flex gap-2 items-end p-2 border rounded-md">
                                <FormField control={form.control} name={`schedule.${index}.day`} render={({ field }) => (
                                    <FormItem className="flex-1"><FormLabel>Dia</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                <SelectItem value="todos">Todos os dias</SelectItem>
                                                <SelectItem value="uteis">Dias Úteis</SelectItem>
                                                <SelectItem value="fds">Fim de Semana</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name={`schedule.${index}.startTime`} render={({ field }) => (
                                    <FormItem><FormLabel>Início</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField control={form.control} name={`schedule.${index}.endTime`} render={({ field }) => (
                                    <FormItem><FormLabel>Fim</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} disabled={fields.length <= 1}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </div>
                        ))}
                         <Button type="button" variant="outline" size="sm" onClick={() => append({ day: 'todos', startTime: '09:00', endTime: '18:00' })}>
                            <PlusCircle className="mr-2 h-4 w-4" />Adicionar Janela
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Segmentação Geográfica</CardTitle>
                    <CardDescription>Desenhe no mapa as áreas onde sua campanha será veiculada.</CardDescription>
                </CardHeader>
                <CardContent>
                    <GeoTargeting control={form.control} />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Interação com Passageiros (Opcional)</CardTitle>
                     <CardDescription>Associe um voucher a esta campanha para aumentar o engajamento.</CardDescription>
                </CardHeader>
                <CardContent>
                     <FormField
                        name="voucherId"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Vincular ShopVoucher</FormLabel>
                                <div className="flex items-center gap-2">
                                     <Ticket className="h-5 w-5 text-muted-foreground" />
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger disabled={vouchersLoading || !vouchers || vouchers.length === 0}>
                                                <SelectValue placeholder={
                                                    vouchersLoading ? "Carregando vouchers..." : 
                                                    (!vouchers || vouchers.length === 0) ? "Nenhum voucher criado" : "Selecione um voucher"
                                                } />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="none">Nenhum</SelectItem>
                                            {vouchers?.map(v => (
                                                <SelectItem key={v.id} value={v.id}>{v.title}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <FormDescription>
                                    O passageiro precisará interagir com a campanha para resgatar este voucher. 
                                    <Link href="/advertiser/shop-vouchers" className="text-primary underline ml-1">Crie um novo voucher aqui.</Link>
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileCheck className="mr-2 h-4 w-4" />}
                    {isEditing ? 'Salvar Alterações e Continuar' : 'Salvar e Continuar'}
                </Button>
            </div>
        </form>
     </Form>
  );
}
