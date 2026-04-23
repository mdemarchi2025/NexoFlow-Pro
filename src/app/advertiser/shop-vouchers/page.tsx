'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Loader2,
  PlusCircle,
  Save,
  ShoppingBag,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useState } from 'react';
import { collection, serverTimestamp, doc, setDoc } from 'firebase/firestore';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  useUser,
  useFirestore,
  errorEmitter,
  FirestorePermissionError,
} from '@/firebase';

/* ===========================
   ZOD SCHEMAS
=========================== */

const surveyOptionSchema = z.object({
  value: z.string().min(1, 'A opção é obrigatória.'),
});

const surveyQuestionSchema = z.object({
  question: z.string().min(1, 'A pergunta é obrigatória.'),
  options: z
    .array(surveyOptionSchema)
    .min(2, 'Adicione pelo menos duas opções.'),
});

const voucherFormSchema = z.object({
  title: z.string().min(5, 'O título é obrigatório.'),
  description: z.string().min(10, 'A descrição é obrigatória.'),
  imageUrl: z
    .string()
    .min(1, 'A imagem é obrigatória.')
    .url('Gere uma imagem usando a IA.'),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.coerce
    .number()
    .min(1, 'O valor do desconto é obrigatório.'),
  surveyQuestions: z
    .array(surveyQuestionSchema)
    .min(1, 'Adicione pelo menos uma pergunta.'),
});

export type VoucherFormValues = z.infer<typeof voucherFormSchema>;

/* ===========================
   COMPONENTE PRINCIPAL
=========================== */

export default function AdvertiserShopVouchersPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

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
      surveyQuestions: [
        { question: '', options: [{ value: '' }, { value: '' }] },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'surveyQuestions',
  });

  /* ===========================
     GERAR IMAGEM VIA API
  =========================== */

  const handleGenerateImage = async () => {
    const { title, description, discountValue, discountType } =
      form.getValues();

    if (!title || !description) {
      toast({
        variant: 'destructive',
        title: 'Preencha os dados',
        description:
          'Informe título e descrição antes de gerar a imagem.',
      });
      return;
    }

    const discountText =
      discountType === 'percentage'
        ? `${discountValue}% OFF`
        : `R$ ${discountValue} de Desconto`;

    const prompt = `
Imagem de marketing profissional para voucher.
Oferta: ${title}
Descrição: ${description}
Desconto: ${discountText}
Estilo moderno, iluminação de estúdio, foco no produto.
`;

    setIsGeneratingImage(true);
    form.setValue('imageUrl', '');

    try {
      const response = await fetch('/api/generate-voucher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        throw new Error('Erro na API');
      }

      const data = await response.json();

      if (data.imageUrl) {
        form.setValue('imageUrl', data.imageUrl, {
          shouldValidate: true,
        });

        toast({
          title: 'Imagem Gerada!',
          description: 'Imagem criada com sucesso.',
        });
      }
    } catch (error) {
      console.error(error);

      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível gerar a imagem.',
      });
    } finally {
      setIsGeneratingImage(false);
    }
  };

  /* ===========================
     SUBMIT FIRESTORE
  =========================== */

  const onSubmit = async (data: VoucherFormValues) => {
    if (!firestore || !user) {
      toast({
        variant: 'destructive',
        title: 'Erro de autenticação',
      });
      return;
    }

    setIsLoading(true);

    try {
      const surveyDocRef = doc(collection(firestore, 'surveys'));

      await setDoc(surveyDocRef, {
        id: surveyDocRef.id,
        advertiserId: user.uid,
        title: `Pesquisa para: ${data.title}`,
        questions: data.surveyQuestions.map((q) => ({
          question: q.question,
          options: q.options.map((opt) => opt.value),
        })),
        createdAt: serverTimestamp(),
      });

      const voucherDocRef = doc(collection(firestore, 'vouchers'));

      await setDoc(voucherDocRef, {
        id: voucherDocRef.id,
        ...data,
        surveyId: surveyDocRef.id,
        advertiserId: user.uid,
        createdAt: serverTimestamp(),
      });

      toast({ title: 'Voucher criado com sucesso!' });

      form.reset();
    } catch (error: any) {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: 'surveys/vouchers',
          operation: 'create',
          requestResourceData: data,
        })
      );
    } finally {
      setIsLoading(false);
    }
  };

  const discountType = form.watch('discountType');

  /* ===========================
     UI
  =========================== */

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6"
        >
          <Card>
            <CardHeader>
              <div className="flex items-center gap-4">
                <ShoppingBag className="h-8 w-8 text-primary" />
                <div>
                  <CardTitle>Gestão de ShopVouchers</CardTitle>
                  <CardDescription>
                    Crie vouchers com auxílio da IA.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="discountType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="percentage">
                            %
                          </SelectItem>
                          <SelectItem value="fixed">
                            R$
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="discountValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valor</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Imagem IA</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4 text-center">
              <Button
                type="button"
                onClick={handleGenerateImage}
                disabled={isGeneratingImage}
              >
                {isGeneratingImage ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-4 w-4" />
                )}
                Gerar Imagem
              </Button>

              {form.watch('imageUrl') && (
                <div className="relative aspect-video w-full max-w-md mx-auto">
                  <Image
                    src={form.watch('imageUrl')}
                    alt="Voucher"
                    fill
                    className="object-cover rounded-lg border"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isLoading || isGeneratingImage}
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Publicar
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}