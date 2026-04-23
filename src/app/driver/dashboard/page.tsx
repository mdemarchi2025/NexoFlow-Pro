
'use client';

import { useMemo, useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Wallet, Loader2, QrCode, Award, Badge as BadgeIcon } from "lucide-react"
import { useUser, useFirestore, useCollection } from "@/firebase"
import { Button } from "@/components/ui/button"
import { collection, query, where } from 'firebase/firestore'
import { safeToDate } from "@/lib/utils"
import { QRCodeSVG } from 'qrcode.react';
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

const PONTOS_PARA_BRL = 100;

interface PlanoMotorista {
    id: string; 
    nome_plano: string;
    percentual_repasse?: number;
    valor_mensal?: number;
    horas_minimas?: number;
    valor_por_hora?: number;
    horas_para_desbloqueio?: number;
}

export default function DriverDashboardPage() {
    const { user, profile, isUserLoading } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    
    const [referralLink, setReferralLink] = useState('');

    const premiosQuery = useMemo(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, "Premios"), where("UID", "==", user.uid));
    }, [firestore, user]);

    const { data: premiosLogs, isLoading: isPremiosLoading } = useCollection(premiosQuery);
    
    const plansQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, "planos_motorista"));
    }, [firestore]);
    const { data: allPlans, isLoading: isPlansLoading } = useCollection<PlanoMotorista>(plansQuery);

    useEffect(() => {
        if (profile?.referralCode) {
            const baseUrl = typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.host}` : '';
            setReferralLink(`${baseUrl}/signup?type=passenger&ref=${profile.referralCode}`);
        }
    }, [profile]);

    const kpis = useMemo(() => {
        let totalGanhos = 0, ganhosMesAtual = 0;
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        if (premiosLogs) {
            premiosLogs.forEach(log => {
                const pontos = log.pontos || 0;
                totalGanhos += pontos;
                const logDate = safeToDate(log.createdAt);
                if (logDate && logDate.getMonth() === currentMonth && logDate.getFullYear() === currentYear) {
                    ganhosMesAtual += pontos;
                }
            });
        }
        
        const formatToBRL = (pontos: number) => (pontos / PONTOS_PARA_BRL).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

        return {
            totalGanhos: formatToBRL(totalGanhos),
            ganhosMesAtual: formatToBRL(ganhosMesAtual),
            passageirosIndicados: profile?.referralsCount || 0
        };
    }, [premiosLogs, profile]);

    const planMetrics = useMemo(() => {
        if (!allPlans || !profile) return { currentPlan: null, otherPlans: [], unlockProgress: 0, freePlanUnlockHours: 5000 };

        const currentPlanId = profile.currentPlanoId || 'free';
        const current = allPlans.find(p => p.id === currentPlanId);
        const others = allPlans.filter(p => p.id !== currentPlanId).sort((a, b) => (a.valor_mensal || 0) - (b.valor_mensal || 0));
        
        const freePlan = allPlans.find(p => p.id === 'free');
        const unlockHours = freePlan?.horas_para_desbloqueio || 5000;
        const progress = currentPlanId === 'free' ? Math.min(((profile.accumulatedHours || 0) / unlockHours) * 100, 100) : 100;

        return { currentPlan: current, otherPlans: others, unlockProgress: progress, freePlanUnlockHours: unlockHours };
    }, [allPlans, profile]);

    const handlePlanSelection = (plan: PlanoMotorista) => {
        const accumulated = profile?.accumulatedHours || 0;
        if (accumulated < planMetrics.freePlanUnlockHours) {
            toast({
                variant: "destructive",
                title: "Meta Pendente",
                description: `Você precisa de ${planMetrics.freePlanUnlockHours}h de conexão para desbloquear planos pagos. Você tem ${accumulated}h.`,
            });
        } else {
            toast({ title: "Interesse Registrado!", description: `Nossa equipe entrará em contato para migrar você para o plano ${plan.nome_plano}.` });
        }
    };

    if (isUserLoading || isPlansLoading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-center">Painel do Motorista</h1>
            
            <div className="grid gap-4 md:grid-cols-3">
                <Card><CardHeader className="pb-2"><CardTitle className="text-sm">Ganhos Totais</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{kpis.totalGanhos}</div></CardContent></Card>
                <Card><CardHeader className="pb-2"><CardTitle className="text-sm">Este Mês</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{kpis.ganhosMesAtual}</div></CardContent></Card>
                <Card><CardHeader className="pb-2"><CardTitle className="text-sm">Indicações</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{kpis.passageirosIndicados}</div></CardContent></Card>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2"><Award className="text-primary"/><CardTitle>Planos de Monetização</CardTitle></div>
                    <CardDescription>Acompanhe seu progresso e aumente seu percentual de repasse.</CardDescription>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {planMetrics.currentPlan && (
                        <Card className="border-primary bg-primary/5">
                            <CardHeader><CardTitle className="text-lg flex justify-between">{planMetrics.currentPlan.nome_plano}<Badge>Atual</Badge></CardTitle></CardHeader>
                            <CardContent>
                                {planMetrics.currentPlan.id === 'free' ? (
                                    <div className="space-y-4">
                                        <p className="text-2xl font-bold">R$ {planMetrics.currentPlan.valor_por_hora?.toFixed(2)}/h</p>
                                        <div className="space-y-1">
                                            <div className="flex justify-between text-xs font-medium"><span>Evolução</span><span>{profile?.accumulatedHours || 0}/{planMetrics.freePlanUnlockHours}h</span></div>
                                            <Progress value={planMetrics.unlockProgress} />
                                        </div>
                                    </div>
                                ) : <p className="text-2xl font-bold">{planMetrics.currentPlan.percentual_repasse}% de Repasse</p>}
                            </CardContent>
                            <CardFooter><Button disabled className="w-full">Plano Ativo</Button></CardFooter>
                        </Card>
                    )}
                    {planMetrics.otherPlans.map(plan => (
                        <Card key={plan.id}>
                            <CardHeader><CardTitle className="text-lg">{plan.nome_plano}</CardTitle></CardHeader>
                            <CardContent>
                                <p className="text-2xl font-bold">{plan.percentual_repasse || 0}% <span className="text-sm font-normal text-muted-foreground">repasse</span></p>
                                <p className="text-xs text-muted-foreground mt-2">Mensalidade: R$ {plan.valor_mensal?.toFixed(2)}</p>
                            </CardContent>
                            <CardFooter><Button variant="outline" className="w-full" onClick={() => handlePlanSelection(plan)}>Upgrade</Button></CardFooter>
                        </Card>
                    ))}
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle>Indique e Ganhe</CardTitle></CardHeader>
                <CardContent className="flex flex-col items-center gap-4">
                    <div className="p-4 bg-white rounded-lg border">
                        {referralLink ? <QRCodeSVG value={referralLink} size={180} /> : <Loader2 className="animate-spin"/>}
                    </div>
                    <p className="text-sm text-muted-foreground text-center">Indique novos passageiros e ganhe bônus por cada cadastro completo.</p>
                    <Button variant="secondary" onClick={() => { navigator.clipboard.writeText(referralLink); toast({ title: "Copiado!" }); }}>Copiar Link de Convite</Button>
                </CardContent>
            </Card>
        </div>
    )
}
