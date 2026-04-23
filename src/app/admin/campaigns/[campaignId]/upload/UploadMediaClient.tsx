'use client';

import { useRouter } from "next/navigation";
import { useUser } from "@/firebase";
import { doc, setDoc, DocumentData } from "firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, ArrowLeft, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";

interface UploadMediaComponentProps {
  campaign: DocumentData;
  campaignId: string;
}

export default function UploadMediaComponent({ campaign, campaignId }: UploadMediaComponentProps) {
  const router = useRouter();
  const { user, profile } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleEmailRedirect = async () => {
    if (!firestore || !user || !profile) return;
    
    // Assegura que o status seja 'pending_approval'
    const campaignDocRef = doc(firestore, 'campaigns', campaignId);
    await setDoc(campaignDocRef, { status: 'pending_approval' }, { merge: true });

    const subject = `Mídia para Campanha: ${campaign.name} [ID: ${campaignId}]`;
    const body = `Olá, equipe NexoFlow!\n\nEstou enviando em anexo o arquivo de mídia (vídeo ou imagem) para a campanha "${campaign.name}".\n\nPor favor, confirmem o recebimento e a associação do arquivo à sua campanha.\n\nObrigado!`;
    window.location.href = `mailto:contato@openmidconnect.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    toast({
      title: "Passo Finalizado!",
      description: "Sua campanha foi submetida para aprovação. Agora, basta enviar o e-mail com o anexo.",
    });

    // Redireciona de volta para a lista de campanhas
    const prefix = profile?.userType === 'admin' ? '/admin' : '/advertiser';
    router.push(`${prefix}/campaigns`);
    router.refresh();
  };
  
  if (!campaign) {
      return (
        <Card className="max-w-xl mx-auto">
            <CardHeader className="text-center">
                 <AlertCircle className="mx-auto h-12 w-12 text-destructive" />
                <CardTitle className="mt-4">Campanha não encontrada</CardTitle>
                <CardDescription>A campanha para a qual você está tentando enviar um arquivo não foi encontrada.</CardDescription>
            </CardHeader>
        </Card>
      )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Passo Final: Envio da Mídia por E-mail</CardTitle>
          <CardDescription>Para finalizar a submissão da campanha "{campaign.name}", siga os passos abaixo.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="text-left bg-muted p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Instruções de Envio:</h4>
                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                    <li>Clique no botão "Enviar Mídia por E-mail" abaixo.</li>
                    <li>Seu aplicativo de e-mail será aberto com uma mensagem pré-preenchida.</li>
                    <li>Anexe seu arquivo de vídeo (MP4) ou imagem (JPG/PNG) ao e-mail.</li>
                    <li>Envie o e-mail. Nossa equipe irá processar e associar a mídia à sua campanha.</li>
                </ol>
            </div>
          
            <Button onClick={handleEmailRedirect} className="w-full">
                <Mail className="mr-2 h-4 w-4" />
                Enviar Mídia por E-mail e Submeter Campanha
            </Button>

            <div className="text-center">
                <Button variant="outline" size="sm" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar
                </Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
