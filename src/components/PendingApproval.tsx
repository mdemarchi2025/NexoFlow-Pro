
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, LogOut, FileText, CheckCircle, Mail, Loader2 } from "lucide-react";
import { useUser } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { revokeSession } from "@/services/user-service";

export default function PendingApprovalPage() {
    const { user, profile, isUserLoading } = useUser();
    const { toast } = useToast();
    const router = useRouter();

    const handleLogout = async () => {
        try {
            await revokeSession();
            router.push("/");
            toast({
                title: "Logout Realizado",
                description: "Você foi desconectado com sucesso.",
            });
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Erro",
                description: "Não foi possível fazer logout.",
            });
        }
    };
    
    const handleEmail = () => {
        if(!user?.email) return;

        let subject = `Documentos para Aprovação - ${user.email}`;
        let body = `Olá, Equipe NexoFlow,\n\nEstou enviando meus documentos para análise e aprovação do meu cadastro.\n\nAtenciosamente,\n${profile?.firstName || ''} ${profile?.lastName || ''}`;

        if (profile?.userType === 'agency' || profile?.userType === 'advertiser') {
             subject = `Documentos para Aprovação de Empresa - ${user.email}`;
             body = `Olá, Equipe NexoFlow,\n\nEstou enviando os documentos da empresa (Contrato Social e Contrato de Serviço) para análise e aprovação.\n\nAtenciosamente,\n${profile?.firstName || ''} ${profile?.lastName || ''}`;
        }
        
        window.location.href = `mailto:contato@openmidconnect.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }

    if (isUserLoading) {
        return (
             <div className="flex h-screen w-full items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    // Se o perfil já estiver em análise, mostra uma tela de sucesso.
    if (profile?.profileStatus === 'em_analise') {
        return (
             <div className="flex items-center justify-center h-full p-4">
                <Card className="w-full max-w-2xl text-center">
                    <CardHeader>
                        <div className="mx-auto bg-green-500/10 p-4 rounded-full w-fit mb-4">
                            <CheckCircle className="h-10 w-10 text-green-500" />
                        </div>
                        <CardTitle className="text-2xl">Cadastro em Análise</CardTitle>
                        <CardDescription>
                            Seus documentos foram recebidos e estão sendo analisados pela nossa equipe.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <p className="text-muted-foreground text-sm">
                            Este processo geralmente leva até 48 horas úteis. Você será notificado por e-mail assim que sua conta for ativada. Agradecemos sua paciência!
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button variant="outline" onClick={handleLogout}>
                                <LogOut className="mr-2 h-4 w-4" /> Sair
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (profile?.userType === 'candidato') {
      return (
        <div className="flex items-center justify-center h-full p-4">
            <Card className="w-full max-w-2xl">
                <CardHeader className="text-center">
                    <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit mb-4">
                        <FileText className="h-10 w-10 text-primary" />
                    </div>
                    <CardTitle className="text-2xl">Cadastro em Análise</CardTitle>
                    <CardDescription>
                        Suas informações foram recebidas e estão sendo analisadas pela nossa equipe.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 text-center">
                    <p className="text-muted-foreground text-sm">
                        Entraremos em contato pelo e-mail cadastrado assim que houver novidades. Agradecemos seu interesse em fazer parte da equipe NexoFlow!
                    </p>
                    <Button variant="outline" onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" /> Sair
                    </Button>
                </CardContent>
            </Card>
        </div>
      )
    }

    // Tela de envio de documentos por email para agências e outros perfis que necessitem
    if (profile?.profileStatus === 'pending_completion' || profile?.profileStatus === 'pending_approval') {
        
        let requiredDocs = '';
        if (profile.userType === 'advertiser' || profile.userType === 'agency') {
            requiredDocs = 'Contrato Social e Contrato de Serviço Assinado';
        }

        // Se for um perfil que precisa enviar docs
        if (requiredDocs) {
             return (
                <div className="flex items-center justify-center h-full p-4">
                    <Card className="w-full max-w-2xl text-center">
                        <CardHeader>
                            <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit mb-4">
                                <Mail className="h-10 w-10 text-primary" />
                            </div>
                            <CardTitle className="text-2xl">Etapa Final: Envie seus Documentos</CardTitle>
                            <CardDescription>
                                Para ativar sua conta, por favor, envie os seguintes documentos para o nosso e-mail de verificação.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="text-left bg-muted p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Instruções:</h4>
                                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                                    <li>Clique no botão abaixo para abrir seu cliente de e-mail.</li>
                                    <li>Anexe cópias legíveis do seu <strong>{requiredDocs}</strong>.</li>
                                    <li>Envie o e-mail. Nossa equipe irá analisar e ativar sua conta.</li>
                                </ol>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Button onClick={handleEmail} size="lg">
                                    <Mail className="mr-2 h-4 w-4" /> Enviar E-mail com Documentos
                                </Button>
                                <Button variant="outline" onClick={handleLogout}>
                                    <LogOut className="mr-2 h-4 w-4" /> Sair e fazer depois
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground pt-4">
                                Após o envio, o status da sua conta será atualizado para "Em Análise". Você será notificado assim que a verificação for concluída.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )
        }
    }

    // Fallback para motoristas, passageiros e outros casos
    return (
         <div className="flex items-center justify-center h-full p-4">
            <Card className="w-full max-w-lg text-center">
                <CardHeader>
                    <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit mb-4">
                        <Clock className="h-10 w-10 text-primary" />
                    </div>
                    <CardTitle className="text-2xl">Cadastro em Análise</CardTitle>
                    <CardDescription>
                       Seu perfil foi enviado e está sendo analisado pela nossa equipe.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                     <p className="text-muted-foreground">
                        Este processo geralmente leva até 48 horas úteis. Você será notificado por e-mail assim que sua conta for ativada.
                    </p>
                     <Button variant="outline" onClick={handleLogout} className="mt-4">
                        <LogOut className="mr-2 h-4 w-4" /> Sair
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
