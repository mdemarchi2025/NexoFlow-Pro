
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useMemo, useState, useEffect } from 'react';
import { doc, getDocs, collection, addDoc, serverTimestamp, query, where } from 'firebase/firestore';
import Image from 'next/image';
import { useDoc, useUser, useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Types based on backend.json
interface Voucher {
    id: string;
    title: string;
    description: string;
    imageUrl: string;
    surveyId: string;
    discountType: 'percentage' | 'fixed';
    discountValue: number;
}

interface SurveyQuestion {
    question: string;
    options: string[];
}

interface Survey {
    id: string;
    title: string;
    questions: SurveyQuestion[];
}

// Subcomponente reutilizável para renderizar o formulário da pesquisa.
function SurveyFormComponent({ survey, onSubmit, isLoading }: { survey: Survey, onSubmit: (data: any) => void, isLoading: boolean }) {
  // Cria um schema de validação Zod dinamicamente com base nas perguntas da pesquisa.
  const zodShape = survey.questions.reduce((acc, q, index) => {
    acc[`question_${index}`] = z.string({ required_error: "Esta resposta é obrigatória." });
    return acc;
  }, {} as Record<string, z.ZodTypeAny>);
  
  const formSchema = z.object(zodShape);

  // Inicializa o react-hook-form com o schema dinâmico.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {survey.questions.map((q, index) => (
          <FormField
            key={index}
            control={form.control}
            name={`question_${index}`}
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>{q.question}</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex flex-col space-y-1"
                  >
                    {q.options.map((opt, optIndex) => (
                      <FormItem key={optIndex} className="flex items-center space-x-3 space-y-0">
                        <FormControl><RadioGroupItem value={opt} /></FormControl>
                        <FormLabel className="font-normal">{opt}</FormLabel>
                      </FormItem>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
        <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Send className="mr-2 h-4 w-4" />}
             Enviar Respostas e Obter Voucher
        </Button>
      </form>
    </Form>
  );
}


export default function VoucherDetailPage() {
    const params = useParams();
    const router = useRouter();
    const voucherId = params.voucherId as string;

    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    
    const [isLoading, setIsLoading] = useState(false);
    const [isAlreadyRedeemed, setIsAlreadyRedeemed] = useState(false);

    const voucherDocRef = useMemo(() => {
        if (!firestore || !voucherId) return null;
        return doc(firestore, 'vouchers', voucherId);
    }, [firestore, voucherId]);

    const { data: voucher, isLoading: isLoadingVoucher, error: voucherError } = useDoc<Voucher>(voucherDocRef);

    const surveyDocRef = useMemo(() => {
        if (!firestore || !voucher?.surveyId) return null;
        return doc(firestore, 'surveys', voucher.surveyId);
    }, [firestore, voucher]);

    const { data: survey, isLoading: isLoadingSurvey, error: surveyError } = useDoc<Survey>(surveyDocRef);

    // Check if user has already redeemed this voucher
    useEffect(() => {
        if (!user || !firestore || !voucherId) return;

        const checkRedemption = async () => {
            const premiosRef = collection(firestore, 'Premios');
            const q = query(premiosRef, where('UID', '==', user.uid), where('voucherId', '==', voucherId));
            const querySnapshot = await getDocs(q);
            if (!querySnapshot.empty) {
                setIsAlreadyRedeemed(true);
            }
        };
        checkRedemption();
    }, [user, firestore, voucherId]);

    const handleSurveySubmit = async (surveyData: any) => {
        if (!user || !firestore || !voucher) {
            toast({ variant: 'destructive', title: 'Erro', description: 'Usuário não autenticado ou voucher inválido.' });
            return;
        }
        
        setIsLoading(true);

        try {
            // Re-check for redemption to prevent race conditions
            const premiosRef = collection(firestore, 'Premios');
            const q = query(premiosRef, where('UID', '==', user.uid), where('voucherId', '==', voucher.id));
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                toast({ title: 'Voucher já resgatado', description: `Você já resgatou este voucher.` });
                setIsAlreadyRedeemed(true);
                setIsLoading(false);
                return;
            }

            await addDoc(premiosRef, {
                UID: user.uid,
                pontos: 0, // Vouchers não dão pontos, apenas o desconto
                descricao: `Resgate do voucher: "${voucher.title}"`,
                voucherId: voucher.id,
                surveyId: voucher.surveyId,
                surveyResponses: surveyData,
                createdAt: serverTimestamp(),
                status: 'Creditado',
            });

            toast({
                title: `Parabéns! Voucher Resgatado!`,
                description: `Apresente este voucher no estabelecimento parceiro.`,
                className: 'bg-green-500 text-white'
            });
            
            setIsAlreadyRedeemed(true);

        } catch (error: any) {
            const contextualError = new FirestorePermissionError({
                operation: 'create',
                path: `Premios`,
                requestResourceData: { UID: user.uid, voucherId: voucher.id },
            });
            errorEmitter.emit('permission-error', contextualError);
        } finally {
            setIsLoading(false);
        }
    };
    
    const pageIsLoading = isLoadingVoucher || isLoadingSurvey;

    if (pageIsLoading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }
    
    if (voucherError || surveyError) {
        return (
            <div className="container mx-auto py-8">
                <Card className="text-center">
                    <CardHeader>
                        <AlertCircle className="mx-auto h-12 w-12 text-destructive"/>
                        <CardTitle className="mt-4">Erro ao Carregar</CardTitle>
                        <CardDescription>Não foi possível carregar os detalhes do voucher ou da pesquisa.</CardDescription>
                    </CardHeader>
                     <CardFooter>
                         <Button variant="outline" onClick={() => router.back()} className="mx-auto">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        );
    }
    
    if (!voucher) {
         return (
            <div className="container mx-auto py-8">
                <Card className="text-center">
                    <CardHeader>
                         <AlertCircle className="mx-auto h-12 w-12 text-destructive"/>
                        <CardTitle className="mt-4">Voucher não encontrado</CardTitle>
                    </CardHeader>
                     <CardFooter>
                         <Button variant="outline" onClick={() => router.back()} className="mx-auto">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-8 max-w-3xl">
            <Button variant="outline" onClick={() => router.back()} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para a loja
            </Button>
            <Card>
                <div className="relative h-64 w-full">
                    {voucher && (
                        <Image src={voucher.imageUrl} alt={voucher.title} fill className="object-cover rounded-t-lg" />
                    )}
                </div>
                <CardHeader>
                    <CardTitle className="text-2xl">{voucher.title}</CardTitle>
                    <CardDescription>{voucher.description}</CardDescription>
                </CardHeader>
                <CardContent>
                    {isAlreadyRedeemed ? (
                        <div className="bg-green-100 dark:bg-green-900/30 border-l-4 border-green-500 text-green-700 dark:text-green-300 p-4 rounded-md text-center">
                            <CheckCircle className="mx-auto h-12 w-12 mb-2" />
                            <p className="font-bold">Voucher Resgatado!</p>
                            <p className="text-sm">Você já pode usar este benefício. Apresente esta tela no estabelecimento.</p>
                        </div>
                    ) : survey ? (
                        <SurveyFormComponent survey={survey} onSubmit={handleSurveySubmit} isLoading={isLoading} />
                    ) : (
                         <div className="text-center text-muted-foreground p-8">
                             <p>Este voucher não requer uma pesquisa. Clique para confirmar o resgate.</p>
                              <Button onClick={() => handleSurveySubmit({})} className="mt-4" disabled={isLoading}>
                                 {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                                 Confirmar Resgate
                              </Button>
                         </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
