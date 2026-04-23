// User Provedor. Página de avisos e atualizações para o anunciante.
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Megaphone, ShieldCheck } from "lucide-react";

// Mock de dados para os avisos. Em um cenário real, isso viria de um CMS ou do Firestore.
const notices = [
    {
        icon: <Megaphone className="h-4 w-4" />,
        title: "Novos Formatos de Anúncio Disponíveis!",
        description: "Adicionamos suporte para anúncios em vídeo verticais e banners interativos. Atualize suas campanhas para aproveitar ao máximo."
    },
    {
        icon: <ShieldCheck className="h-4 w-4" />,
        title: "Atualização da Política de Privacidade",
        description: "Nossa política de privacidade foi atualizada em 01/08/2024 para refletir as novas regulamentações de proteção de dados. "
    },
]

/**
 * Página de Avisos para Anunciantes.
 * 
 * Exibe uma lista de atualizações importantes, notícias e mudanças
 * relevantes para os anunciantes na plataforma NexoFlow.
 */
export default function NoticesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Avisos e Atualizações</CardTitle>
        <CardDescription>Mantenha-se informado sobre as últimas notícias e mudanças na plataforma.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {notices.map((notice, index) => (
             <Alert key={index}>
                {notice.icon}
                <AlertTitle>{notice.title}</AlertTitle>
                <AlertDescription>
                    {notice.description}
                </AlertDescription>
            </Alert>
        ))}
        {/* Mensagem exibida se não houver avisos */}
        {notices.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-64">
                <p className="text-muted-foreground">Nenhum aviso no momento.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
