'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, PlusCircle, Save, ShoppingBag, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { collection, addDoc, serverTimestamp, doc, setDoc } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';

const surveyOptionSchema = z.object({
  value: z.string().min(1, 'A opção é obrigatória.'),
});

const surveyQuestionSchema = z.object({
  question: z.string().min(1, 'A pergunta é obrigatória.'),
  options: z.array(surveyOptionSchema).min(2, 'Adicione pelo menos duas opções.'),
});

const voucherFormSchema = z.object({
  title: z.string().min(5, 'O título é obrigatório.'),
  description: z.string().min(10, 'A descrição é obrigatória.'),
  imageUrl: z.string().url({ message: "Por favor, faça o upload de uma imagem." }).min(1, "A imagem é obrigatória."),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.coerce.number().min(1, 'O valor do desconto é obrigatório.'),
  surveyQuestions: z.array(surveyQuestionSchema).min(1, 'Adicione pelo menos uma pergunta.'),
});

export type VoucherFormValues = z.infer<typeof voucherFormSchema>;

export default function AdvertiserShopVouchersPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();

  const form = useForm<VoucherFormValues>({
    resolver: zodResolver(voucherFormSchema),
    defaultValues: {
      title: '',
      description: '',
      imageUrl: '',
      discountType: 'percentage',
      discountValue: 10,
      surveyQuestions: [{ question: '', options: [{ value: '' }, { value: '' }] }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'surveyQuestions',
  });

  const handleImageUpload = async (file: File | undefined) => {
    if (!file || !user) return;

    setSelectedFileName(file.name);
    setIsUploading(true);
    const storage = getStorage();
    const storageRef = ref(storage, `voucher_images/${user.uid}/${uuidv4()}-${file.name}`);

    try {
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      form.setValue('imageUrl', downloadURL, { shouldValidate: true });
      toast({
        title: "Upload Concluído!",
        description: "A imagem do voucher foi carregada. Salve para confirmar.",
      });
    } catch (error) {
      console.error("Erro no upload da imagem:", error);
      toast({ variant: 'destructive', title: 'Erro de Upload', description: 'Não foi possível enviar a imagem.' });
    } finally {
      setIsUploading(false);
    }
  };


  const onSubmit = async (data: VoucherFormValues) => {
    if (!firestore || !user) {
        toast({
            variant: "destructive",
            title: "Erro de Autenticação",
            description: "Você precisa estar logado para criar um voucher.",
        });
        return;
    }

    setIsLoading(true);

    try {
        const surveyDocRef = doc(collection(firestore, 'surveys'));
        const surveyData = {
            id: surveyDocRef.id,
            advertiserId: user.uid,
            title: `Pesquisa para: ${data.title}`,
            questions: data.surveyQuestions.map(q => ({
                question: q.question,
                options: q.options.map(opt => opt.value)
            })),
            createdAt: serverTimestamp(),
        };
        await setDoc(surveyDocRef, surveyData);

        const voucherDocRef = doc(collection(firestore, 'vouchers'));
        const voucherData = {
            id: voucherDocRef.id,
            title: data.title,
            description: data.description,
            imageUrl: data.imageUrl,
            discountType: data.discountType,
            discountValue: data.discountValue,
            surveyId: surveyDocRef.id,
            advertiserId: user.uid,
            createdAt: serverTimestamp(),
        };
        await setDoc(voucherDocRef, voucherData);
        
        toast({
            title: 'Voucher Criado com Sucesso!',
            description: `O voucher "${data.title}" agora está disponível para os passageiros.`,
        });
        
        form.reset();

    } catch (error: any) {
        console.error("Erro ao criar voucher e pesquisa:", error);
        const contextualError = new FirestorePermissionError({
            path: `surveys or vouchers`,
            operation: 'create',
            requestResourceData: { voucher: data },
        });
        errorEmitter.emit('permission-error', contextualError);
    } finally {
        setIsLoading(false);
    }
  };
  
  const discountType = form.watch('discountType');

  return (
    <div className="space-y-6">
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-4">
                            <ShoppingBag className="h-8 w-8 text-primary"/>
                            <div>
                                <CardTitle>Gestão de ShopVouchers</CardTitle>
                                <CardDescription>Crie seus vouchers de desconto para atrair clientes e coletar insights.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                            <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Título do Voucher</FormLabel>
                                <FormControl><Input placeholder="Ex: 20% de Desconto em todo o site" {...field} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Descrição Curta</FormLabel>
                                <FormControl><Textarea placeholder="Descreva a oferta e o que o cliente ganha." {...field} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />

                            <FormField
                                control={form.control}
                                name="imageUrl"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Imagem do Voucher</FormLabel>
                                    <FormControl>
                                        <div className="p-4 border-2 border-dashed rounded-lg text-center">
                                            <label htmlFor="image-upload" className="cursor-pointer">
                                                <div className="flex flex-col items-center justify-center space-y-2">
                                                    <Upload className="h-8 w-8 text-muted-foreground" />
                                                    <p className="text-sm text-muted-foreground">Arraste uma imagem ou clique para selecionar</p>
                                                    <p className="text-xs text-muted-foreground">PNG ou JPG de até 5MB</p>
                                                     {selectedFileName && !isUploading && <span className="text-xs font-semibold text-foreground">{selectedFileName}</span>}
                                                </div>
                                            </label>
                                            <Input 
                                                id="image-upload" 
                                                type="file" 
                                                className="hidden" 
                                                accept="image/png, image/jpeg"
                                                onChange={(e) => handleImageUpload(e.target.files?.[0])}
                                            />
                                        </div>
                                    </FormControl>
                                    {isUploading && <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2"><Loader2 className="animate-spin h-4 w-4" /><span>Enviando imagem...</span></div>}
                                     {form.watch('imageUrl') && !isUploading && (
                                        <div className="text-sm text-green-600 font-medium mt-2">Imagem carregada com sucesso!</div>
                                    )}
                                    <FormMessage className="pl-2 pt-1"/>
                                    </FormItem>
                                )}
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="discountType"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tipo de Desconto</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                                            <SelectContent>
                                                <SelectItem value="percentage">Porcentagem (%)</SelectItem>
                                                <SelectItem value="fixed">Valor Fixo (R$)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="discountValue"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Valor do Desconto</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                                                    {discountType === 'fixed' ? 'R$' : '%'}
                                                </span>
                                                <Input type="number" className="pl-8" {...field}/>
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Pesquisa Associada ao Voucher</CardTitle>
                        <CardDescription>Adicione as perguntas que o cliente deve responder para obter o desconto.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {fields.map((field, index) => (
                            <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute top-2 right-2"
                                    onClick={() => remove(index)}
                                    disabled={fields.length <= 1}
                                >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                                <FormField
                                    control={form.control}
                                    name={`surveyQuestions.${index}.question`}
                                    render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Pergunta {index + 1}</FormLabel>
                                        <FormControl>
                                        <Input placeholder={`Ex: Com que frequência você...?`} {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />
                                <QuestionOptions fieldName={`surveyQuestions.${index}.options`} form={form} />
                            </div>
                        ))}
                         <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            onClick={() => append({ question: '', options: [{ value: '' }, { value: '' }] })}
                        >
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Adicionar Pergunta
                        </Button>
                    </CardContent>
                </Card>
                
                 <div className="flex justify-end">
                    <Button type="submit" disabled={isLoading || isUploading} size="lg">
                        {isLoading || isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Salvar e Publicar Voucher
                    </Button>
                </div>

            </form>
        </Form>
    </div>
  );
}

function QuestionOptions({ fieldName, form }: { fieldName: `surveyQuestions.${number}.options`, form: any }) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: fieldName,
  });

  return (
    <div className="space-y-2 pl-4 border-l-2">
        <FormLabel className="text-xs text-muted-foreground">Opções de Resposta</FormLabel>
         {fields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-2">
                <FormField
                    control={form.control}
                    name={`${fieldName}.${index}.value`}
                    render={({ field }) => (
                    <FormItem className="flex-1">
                        <FormControl>
                        <Input placeholder={`Opção ${index + 1}`} {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} disabled={fields.length <= 2}>
                    <Trash2 className="h-4 w-4" />
                 </Button>
            </div>
         ))}
         <Button type="button" variant="outline" size="sm" onClick={() => append({ value: '' })}>
            <PlusCircle className="mr-2 h-4 w-4" />Adicionar Opção
        </Button>
    </div>
  );
}
