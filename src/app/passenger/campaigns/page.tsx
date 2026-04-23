'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlayCircle, Award, CheckCircle, Loader2, Send } from 'lucide-react';
import { useUser, useFirestore, errorEmitter, FirestorePermissionError, useCollection } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import Image from 'next/image';
import { Campaign, SurveyQuestion } from '@/types/campaign';


/**
 * Subcomponente reutilizável para renderizar o formulário da pesquisa.
 * @param {object} props - Propriedades do componente.
 * @param {SurveyQuestion[]} props.survey - O array de perguntas da pesquisa.
 * @param {function} props.onSubmit - A função a ser chamada ao submeter o formulário.
 */
function SurveyForm({ survey, onSubmit }: { survey: SurveyQuestion[], onSubmit: (data: any) => void }) {
  // Cria um schema de validação Zod dinamicamente com base nas perguntas da pesquisa.
  const zodShape = survey.reduce((acc, q, index) => {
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
        {survey.map((q, index) => (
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
                    {q.options.map(opt => (
                      <FormItem key={opt} className="flex items-center space-x-3 space-y-0">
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
        <Button type="submit" className="w-full">
            <Send className="mr-2 h-4 w-4" /> Enviar Respostas e Coletar Pontos
        </Button>
      </form>
    </Form>
  );
}

/**
 * Página de Campanhas Interativas para Passageiros.
 *
 * Permite que passageiros assistam a vídeos de campanhas, respondam a pesquisas
 * rápidas e ganhem "Nexo Points" como recompensa.
 * Inclui uma verificação para impedir que o mesmo usuário ganhe pontos mais de uma vez
 * pela mesma campanha.
 */
export default function PassengerCampaignsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const campaignsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'campaigns'), where('status', '==', 'active'));
  }, [firestore]);

  const { data: allCampaigns, isLoading: isLoadingCampaigns } = useCollection<Campaign>(campaignsQuery);

  const interactiveCampaigns = useMemo(() => {
    return allCampaigns?.filter(c => c.survey && c.points) || [];
  }, [allCampaigns]);


  // Estado para controlar qual campanha está selecionada e aberta no modal (Dialog).
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  // Estado para gerenciar os passos da interação: assistir vídeo, responder pesquisa, ou concluído.
  const [interactionStep, setInteractionStep] = useState<'watching' | 'survey' | 'done'>('watching');
  // Estado para controlar o loader durante o processamento da recompensa.
  const [isLoading, setIsLoading] = useState(false);
  // Estado para armazenar os IDs das campanhas que o usuário já concluiu nesta sessão.
  const [watchedCampaigns, setWatchedCampaigns] = useState<string[]>([]);

  /**
   * Abre o modal de uma campanha específica e reseta o passo da interação para 'watching'.
   * @param {Campaign} campaign - A campanha a ser aberta.
   */
  const openCampaign = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setInteractionStep(campaign.mediaUrl && campaign.mediaType === 'video' ? 'watching' : 'survey');
  }

  /**
   * Chamado quando o vídeo da campanha termina de ser assistido.
   * Avança o passo da interação para 'survey'.
   */
  const handleVideoEnd = () => {
    console.log("Vídeo terminou. Exibindo pesquisa.");
    setInteractionStep('survey');
  }

  /**
   * Função principal para conceder os pontos ao usuário após submeter a pesquisa.
   * @param {Campaign} campaign - A campanha concluída.
   * @param {any} surveyData - Os dados da pesquisa respondida.
   */
  const handleGrantPoints = async (campaign: Campaign, surveyData: any) => {
    if (!user || !firestore) {
      toast({ variant: 'destructive', title: 'Erro', description: 'Usuário não autenticado.' });
      return;
    }
    
    setIsLoading(true);

    try {
        const premiosRef = collection(firestore, 'Premios');
        
        // VERIFICAÇÃO DE DUPLICIDADE:
        // Cria uma query para verificar se já existe um registro de prêmio
        // para este usuário e esta campanha específica.
        const q = query(premiosRef, where('UID', '==', user.uid), where('campaignId', '==', campaign.id));
        const querySnapshot = await getDocs(q);

        // Se a query retornar algum documento, o bônus já foi concedido.
        if (!querySnapshot.empty) {
            toast({ title: 'Recompensa já creditada', description: `Você já ganhou pontos por esta campanha.` });
            setIsLoading(false);
            setSelectedCampaign(null);
            return;
        }

        // Se não houver duplicidade, cria o novo registro de prêmio.
        await addDoc(premiosRef, {
            UID: user.uid,
            pontos: campaign.points,
            descricao: `Recompensa por interação com a campanha "${campaign.name}"`,
            campaignId: campaign.id,
            surveyResponses: surveyData, // Salva as respostas da pesquisa junto com o prêmio.
            createdAt: serverTimestamp(),
            status: 'Creditado',
        });

        toast({
            title: `Parabéns! Você ganhou ${campaign.points} pontos!`,
            description: `Sua recompensa foi creditada com sucesso.`,
            className: 'bg-green-500 text-white'
        });

        // Adiciona o ID da campanha à lista de 'assistidas' para desabilitar o botão na UI.
        setWatchedCampaigns(prev => [...prev, campaign.id]);

    } catch (error: any) {
        // Em caso de erro (ex: permissão negada), emite um erro contextual.
        const contextualError = new FirestorePermissionError({
            operation: 'create',
            path: `Premios`,
            requestResourceData: { UID: user.uid, campaignId: campaign.id },
        });
        errorEmitter.emit('permission-error', contextualError);
    } finally {
        setIsLoading(false);
        setSelectedCampaign(null); // Fecha o modal.
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Campanhas Interativas</CardTitle>
          <CardDescription>Assista, responda e ganhe "Nexo Points" para trocar por prêmios!</CardDescription>
        </CardHeader>
      </Card>
      
      {isLoadingCampaigns && (
        <div className="flex h-48 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {!isLoadingCampaigns && interactiveCampaigns.length === 0 && (
        <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
                Nenhuma campanha interativa disponível no momento. Volte em breve!
            </CardContent>
        </Card>
      )}

      {/* Renderiza a lista de campanhas */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {interactiveCampaigns.map((campaign) => {
            const hasWatched = watchedCampaigns.includes(campaign.id);
            return (
                <Card key={campaign.id} className="flex flex-col">
                    <CardHeader>
                        <CardTitle>{campaign.name}</CardTitle>
                        <CardDescription>{campaign.points ? `Recompensa: ${campaign.points} pontos` : 'Ganhe pontos por interagir!'}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <div className="aspect-video bg-muted rounded-md flex items-center justify-center relative overflow-hidden">
                            <Image src={campaign.mediaUrl} alt={campaign.name} fill className="object-cover" />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                <PlayCircle className="h-12 w-12 text-white/80" />
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full" onClick={() => openCampaign(campaign)} disabled={hasWatched}>
                            {hasWatched ? (
                                <><CheckCircle className="mr-2 h-4 w-4" />Recompensa Resgatada</>
                            ) : (
                                <><Award className="mr-2 h-4 w-4" />Assistir e Ganhar {campaign.points} Pontos</>
                            )}
                        </Button>
                    </CardFooter>
                </Card>
            )
        })}
      </div>

      {/* Modal (Dialog) para a interação com a campanha */}
      <Dialog open={!!selectedCampaign} onOpenChange={() => setSelectedCampaign(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{selectedCampaign?.name}</DialogTitle>
            <DialogDescription>
              {interactionStep === 'watching' && "Assista ao vídeo até o final para continuar."}
              {interactionStep === 'survey' && "Responda a pesquisa abaixo para ganhar seus pontos."}
            </DialogDescription>
          </DialogHeader>
          {selectedCampaign && (
            <div className="relative">
              {/* Passo 1: Assistir ao vídeo */}
              {interactionStep === 'watching' && selectedCampaign.mediaUrl && selectedCampaign.mediaType === 'video' && (
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  <video key={selectedCampaign.id} className="w-full h-full" controls autoPlay onEnded={handleVideoEnd}>
                    <source src={selectedCampaign.mediaUrl} type="video/mp4" />
                    Seu navegador não suporta o elemento de vídeo.
                  </video>
                </div>
              )}
              {/* Passo 2: Responder à pesquisa */}
              {interactionStep === 'survey' && selectedCampaign.survey && (
                 <div className="p-4 bg-muted rounded-lg">
                    <SurveyForm survey={selectedCampaign.survey} onSubmit={(data) => handleGrantPoints(selectedCampaign, data)} />
                 </div>
              )}
              {/* Overlay de carregamento */}
              {isLoading && (
                  <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center rounded-lg">
                      <Loader2 className="h-8 w-8 animate-spin text-white mb-2" />
                      <p className="text-white">Processando sua recompensa...</p>
                  </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
