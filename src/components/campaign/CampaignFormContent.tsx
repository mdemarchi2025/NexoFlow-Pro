'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Calendar as CalendarIcon, PlusCircle, Trash2, Upload } from 'lucide-react';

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
import { useUser, useFirestore, useCollection, errorEmitter, FirestorePermissionError } from "@/firebase";
import { doc, setDoc, addDoc, collection } from 'firebase/firestore';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from 'date-fns/locale';
import GeoTargeting from "./GeoTargeting";
import { UserProfile } from "@/types/user";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { v4 as uuidv4 } from 'uuid';

const campaignFormSchema = z.object({
  name: z.string().min(5, { message: 'O nome da campanha é muito curto.' }),
  advertiserId: z.string().optional(),
  budget: z.coerce.number().min(1, 'O orçamento deve ser maior que zero.'),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  mediaUrl: z.string().nullable().optional(),
  mediaType: z.enum(['image', 'video']).nullable().optional(),
  duration: z.coerce.number().optional(),
  schedule: z.array(z.object({
    day: z.string(),
    startTime: z.string(),
    endTime: z.string(),
  })),
}).refine(data => {
    if(data.startDate && data.endDate) {
        return data.endDate > data.startDate;
    }
    return true;
}, {
    message: 'A data final deve ser posterior à data inicial.',
    path: ['endDate'],
});

type CampaignFormValues = z.infer<typeof campaignFormSchema>;

interface CampaignFormContentProps {
  campaignId?: string;
  existingCampaign?: any;
}

export default function CampaignFormContent({ campaignId, existingCampaign }: CampaignFormContentProps) {
  const { toast } = useToast();
  const { user, profile, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);


  const isEditing = !!campaignId;

  const usersQuery = useMemo(() => {
    if (!firestore) return null;
    return collection(firestore, 'users');
  }, [firestore]);

  const { data: users, isLoading: usersLoading } = useCollection<UserProfile>(usersQuery);
  const advertisers = users?.filter(u => u.userType === 'advertiser');

  const form = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: {
        name: existingCampaign?.name || '',
        advertiserId: existingCampaign?.advertiserId || '',
        budget: existingCampaign?.budget || 0,
        startDate: existingCampaign?.startDate ? new Date(existingCampaign.startDate) : undefined,
        endDate: existingCampaign?.endDate ? new Date(existingCampaign.endDate) : undefined,
        mediaUrl: existingCampaign?.mediaUrl || null,
        mediaType: existingCampaign?.mediaType || null,
        duration: existingCampaign?.duration || 0,
        schedule: existingCampaign?.schedule?.length > 0 ? existingCampaign.schedule.map((s:any) => ({
            day: s.day || 'todos',
            startTime: s.startTime || '09:00',
            endTime: s.endTime || '18:00',
        })) : [{ day: 'todos', startTime: '09:00', endTime: '18:00' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "schedule",
  });
  
  const handleMediaUpload = async (file: File | undefined, field: any) => {
    if (!file || !user) return;
    
    setSelectedFileName(file.name);
    setIsUploading(true);
    const storage = getStorage();
    const advertiserIdForUpload = form.getValues('advertiserId') || user.uid;
    const mediaRef = ref(storage, `advertiser_media/${advertiserIdForUpload}/${uuidv4()}-${file.name}`);

    try {
        const snapshot = await uploadBytes(mediaRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        
        field.onChange(downloadURL); // Atualiza o campo do formulário com a URL
        form.setValue('mediaType', file.type.startsWith('video') ? 'video' : 'image');
        
        toast({
          title: "Upload Concluído!",
          description: "A mídia foi carregada. Salve a campanha para confirmar.",
        });

    } catch (error) {
        console.error("Erro no upload:", error);
        toast({ variant: 'destructive', title: 'Erro de Upload', description: 'Não foi possível enviar a mídia.' });
    } finally {
        setIsUploading(false);
    }
  };


  async function onSubmit(values: CampaignFormValues) {
    if (!firestore || !user || !profile) {
      toast({ variant: 'destructive', title: 'Erro de Autenticação' });
      return;
    }
    
    setIsLoading(true);

    const dataToSave = {
      ...values,
      budget: Number(values.budget) || 0,
      startDate: values.startDate ? values.startDate.toISOString() : null,
      endDate: values.endDate ? values.endDate.toISOString() : null,
      mediaUrl: values.mediaUrl || null,
      mediaType: values.mediaType || null,
    };
    
    const advertiserId = profile.userType === 'admin' ? values.advertiserId : user.uid;
    
    if (!advertiserId) {
      toast({ variant: 'destructive', title: 'Anunciante não selecionado.' });
      setIsLoading(false);
      return;
    }

    const finalData = {
        ...dataToSave,
        advertiserId,
        status: isEditing ? (existingCampaign?.status || 'draft') : 'draft',
        updatedAt: new Date().toISOString(),
        createdAt: existingCampaign?.createdAt || new Date().toISOString(),
    };


    try {
      if (isEditing && campaignId) {
        const campaignRef = doc(firestore, 'campaigns', campaignId);
        await setDoc(campaignRef, finalData, { merge: true });
        toast({ title: 'Campanha Atualizada!', description: 'As alterações foram salvas com sucesso.' });
      } else {
        const collectionRef = collection(firestore, 'campaigns');
        const newDocRef = await addDoc(collectionRef, finalData);
        await setDoc(newDocRef, { id: newDocRef.id }, { merge: true }); // Adiciona o ID ao documento
        toast({ title: 'Rascunho Salvo!', description: 'Sua campanha foi salva como rascunho.' });
      }
      
      const destination = profile.userType === 'admin' ? '/admin/campaigns' : '/advertiser/campaigns';
      router.push(destination);
      router.refresh();

    } catch (error: any) {
        const path = isEditing && campaignId ? `campaigns/${campaignId}` : 'campaigns';
        const operation = isEditing ? 'update' : 'create';
        
        const contextualError = new FirestorePermissionError({
            path,
            operation,
            requestResourceData: finalData,
        });
        errorEmitter.emit('permission-error', contextualError);
    } finally {
      setIsLoading(false);
    }
  }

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

            <Card>
                <CardHeader><CardTitle>Mídia da Campanha</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    <FormField
                        control={form.control}
                        name="mediaUrl"
                        render={({ field }) => (
                            <FormItem>
                                <FormControl>
                                     <div className="p-4 border-2 border-dashed rounded-lg text-center">
                                        <label htmlFor="media-upload" className="cursor-pointer">
                                            <div className="flex flex-col items-center justify-center space-y-2">
                                                <Upload className="h-8 w-8 text-muted-foreground" />
                                                <p className="text-sm text-muted-foreground">Arraste um arquivo ou clique para selecionar</p>
                                                <p className="text-xs text-muted-foreground">Vídeo (MP4) ou Imagem (PNG, JPG) de até 100MB</p>
                                                 {selectedFileName && !isUploading && <span className="text-xs font-semibold text-foreground">{selectedFileName}</span>}
                                            </div>
                                        </label>
                                        <Input 
                                            id="media-upload" 
                                            type="file" 
                                            className="hidden" 
                                            accept="image/png, image/jpeg, video/mp4"
                                            onChange={(e) => handleMediaUpload(e.target.files?.[0], field)}
                                        />
                                     </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {isUploading && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="animate-spin h-4 w-4" /><span>Enviando mídia...</span></div>}
                    {form.watch('mediaUrl') && !isUploading && (
                        <div className="text-sm text-green-600 font-medium">Mídia selecionada: <a href={form.watch('mediaUrl')!} target="_blank" rel="noopener noreferrer" className="underline truncate max-w-xs inline-block">{form.watch('mediaUrl')}</a></div>
                    )}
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

            <div className="flex justify-end">
                <Button type="submit" disabled={isLoading || isUploading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {isEditing ? 'Salvar Alterações' : 'Salvar como Rascunho'}
                </Button>
            </div>
        </form>
     </Form>
  )
}
