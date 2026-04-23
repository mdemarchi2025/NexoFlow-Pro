'use client';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ChartTooltip, ChartTooltipContent, ChartContainer } from "@/components/ui/chart"
import { Award, Loader2, Star, Trophy, ShoppingBag } from "lucide-react"
import { useUser, useFirestore, useCollection } from "@/firebase"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useMemo, useEffect, useState } from "react"
import { collection, query, where } from 'firebase/firestore'
import { safeToDate } from "@/lib/utils"
import { format, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const chartConfig = {
  pontos: { label: "Pontos", color: "hsl(var(--chart-1))" },
}

export default function PassengerDashboardPage() {
    const { user, profile, isUserLoading } = useUser();
    const firestore = useFirestore();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const premiosQuery = useMemo(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, "Premios"), where("UID", "==", user.uid));
    }, [firestore, user]);
    
    const { data: premiosLogs, isLoading: isPremiosLoading, error: premiosError } = useCollection(premiosQuery);

    const totalPoints = useMemo(() => {
        if (!premiosLogs) return 0;
        return premiosLogs.reduce((acc, log) => acc + (log.pontos || 0), 0);
    }, [premiosLogs]);
    
    const pointsChartData = useMemo(() => {
        if (!premiosLogs) return [];

        const monthlyPoints = new Map<string, number>();

        for (let i = 5; i >= 0; i--) {
            const date = subMonths(new Date(), i);
            const monthKey = format(date, 'MMM/yy', { locale: ptBR });
            monthlyPoints.set(monthKey, 0);
        }
        
        premiosLogs.forEach(log => {
            const logDate = safeToDate(log.createdAt);
            if (logDate) {
                const monthKey = format(logDate, 'MMM/yy', { locale: ptBR });
                if (monthlyPoints.has(monthKey)) {
                    monthlyPoints.set(monthKey, (monthlyPoints.get(monthKey) || 0) + (log.pontos || 0));
                }
            }
        });
        
        return Array.from(monthlyPoints.entries()).map(([month, pontos]) => ({
            month,
            pontos,
        }));
    }, [premiosLogs]);

    const isLoading = isUserLoading || isPremiosLoading;
    
    if (premiosError) {
        console.error("Erro ao carregar dados do dashboard do passageiro:", premiosError);
    }
    
    if (isLoading) {
        return (
            <div className="flex h-64 w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
             <div className="text-center">
                <h1 className="text-2xl font-bold">Painel do Passageiro</h1>
                <p className="text-muted-foreground">Seu resumo de pontos, recompensas e atividades na plataforma.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">NexoPoints Totais</CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalPoints.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">Continue interagindo para ganhar mais!</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Campanhas Concluídas</CardTitle>
                        <Award className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{premiosLogs?.length || 0}</div>
                        <p className="text-xs text-muted-foreground">Cada campanha concluída te dá mais pontos.</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Nível Atual</CardTitle>
                        <Trophy className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">Explorador</div>
                        <p className="text-xs text-muted-foreground">Acumule pontos para subir de nível.</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                 <Card className="lg:col-span-4">
                    <CardHeader>
                        <CardTitle>Acúmulo de Pontos</CardTitle>
                        <CardDescription>Evolução dos seus pontos nos últimos meses.</CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <ChartContainer config={chartConfig} className="h-[300px] w-full">
                           <ResponsiveContainer width="100%" height="100%">
                             <BarChart data={pointsChartData} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
                               <CartesianGrid vertical={false} />
                               <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                               <YAxis tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => `${value}`} />
                               <ChartTooltip
                                 cursor={false}
                                 content={<ChartTooltipContent indicator="dot" />}
                               />
                               <Bar dataKey="pontos" fill="var(--color-pontos)" radius={4} />
                             </BarChart>
                           </ResponsiveContainer>
                        </ChartContainer>
                    </CardContent>
                </Card>
                 <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Atividade Recente</CardTitle>
                        <CardDescription>Suas últimas recompensas e bônus.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Descrição</TableHead>
                                    <TableHead className="text-right">Pontos</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {premiosLogs?.slice(0, 4).map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell className="font-medium">{log.descricao}</TableCell>
                                        <TableCell className="text-right text-green-500 font-mono">+{log.pontos} pts</TableCell>
                                    </TableRow>
                                ))}
                                {(!premiosLogs || premiosLogs.length === 0) && (
                                     <TableRow>
                                        <TableCell colSpan={2} className="text-center h-24">Nenhuma atividade ainda.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle>Acesso Rápido</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                     <Button variant="secondary" size="lg" className="h-28 flex-col" asChild>
                        <Link href="/passenger/campaigns">
                            <Award className="h-6 w-6 mb-1"/>
                            <span className="text-center text-sm font-medium">Ver Campanhas</span>
                        </Link>
                    </Button>
                    <Button variant="secondary" size="lg" className="h-28 flex-col" asChild>
                        <Link href="/passenger/shop-vouchers">
                            <ShoppingBag className="h-6 w-6 mb-1"/>
                            <span className="text-center text-sm font-medium">ShopVouchers</span>
                        </Link>
                    </Button>
                     <Button variant="secondary" size="lg" className="h-28 flex-col" asChild>
                        <Link href="/gamification">
                            <Trophy className="h-6 w-6 mb-1"/>
                            <span className="text-center text-sm font-medium">Gamificação</span>
                        </Link>
                    </Button>
                     <Button variant="secondary" size="lg" className="h-28 flex-col" asChild>
                         <Link href="/passenger/rewards">
                            <Star className="h-6 w-6 mb-1"/>
                            <span className="text-center text-sm font-medium">Resgatar Prêmios</span>
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}
