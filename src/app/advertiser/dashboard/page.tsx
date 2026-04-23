// User Provedor. Página principal do painel do anunciante, com KPIs, gráficos e resumo de atividades.
'use client';

import { useMemo, useState, useEffect } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChartTooltip, ChartTooltipContent, ChartContainer } from "@/components/ui/chart";
import { Badge } from '@/components/ui/badge';
import { DollarSign, BarChart2, Eye, Loader2 } from "lucide-react";
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { format, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Campaign } from '@/types/campaign';

// Funções utilitárias para mapear o status da campanha para variantes de cor e texto.
const getStatusVariant = (status: string) => {
    switch (status) {
        case 'active': return 'default';
        case 'paused': return 'secondary';
        case 'completed': return 'outline';
        case 'draft': return 'destructive';
        case 'pending_approval': return 'secondary';
        case 'rejected': return 'destructive';
        default: return 'outline';
    }
}

const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
        active: 'Ativa',
        paused: 'Pausada',
        completed: 'Concluída',
        draft: 'Rascunho',
        pending_approval: 'Pendente',
        rejected: 'Rejeitada'
    };
    return labels[status] || status;
}

/**
 * Dashboard principal para o anunciante.
 * 
 * Este componente de cliente exibe uma visão geral dos dados do anunciante, incluindo:
 * - KPIs (Key Performance Indicators) como gasto total, campanhas ativas e impressões.
 * - Um gráfico de barras mostrando o gasto mensal.
 * - Uma tabela com as campanhas mais recentes.
 */
export default function AdvertiserDashboard() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    // Query memoizada para buscar as campanhas do anunciante logado.
    const campaignsQuery = useMemo(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, 'campaigns'), where('advertiserId', '==', user.uid));
    }, [user, firestore]);

    // Hook para buscar os dados da coleção em tempo real.
    const { data: campaigns, isLoading: campaignsLoading } = useCollection<Campaign>(campaignsQuery);

    // Memoiza o cálculo dos KPIs para evitar recálculos a cada renderização.
    const kpis = useMemo(() => {
        if (!campaigns) {
            return {
                totalSpend: 0,
                activeCampaigns: 0,
                totalImpressions: 0,
            };
        }

        // Reduz o array de campanhas para um objeto de KPIs.
        return campaigns.reduce((acc, campaign) => {
            acc.totalSpend += campaign.budget || 0;
            if (campaign.status === 'active') {
                acc.activeCampaigns += 1;
            }
            // A projeção de impressões é um cálculo simples para fins de demonstração.
            const impressions = (campaign.budget || 0) * 100;
            acc.totalImpressions += impressions;
            return acc;
        }, { totalSpend: 0, activeCampaigns: 0, totalImpressions: 0 });
    }, [campaigns]);

    // Memoiza a preparação dos dados para o gráfico de gastos mensais.
    const chartData = useMemo(() => {
        if (!campaigns) return [];
        
        const monthlySpend = new Map<string, number>();
        const monthLabels: string[] = [];

        // Inicializa os últimos 6 meses no mapa para garantir que todos apareçam.
        for (let i = 5; i >= 0; i--) {
            const date = subMonths(new Date(), i);
            const monthKey = format(date, 'yyyy-MM');
            const monthLabel = format(date, 'MMM', { locale: ptBR });
            
            if (!monthlySpend.has(monthKey)) {
                monthlySpend.set(monthKey, 0);
                monthLabels.push(monthLabel);
            }
        }
        
        // Agrega o orçamento das campanhas por mês de início.
        campaigns.forEach(campaign => {
            if (campaign.startDate) {
                const campaignDate = new Date(campaign.startDate);
                const monthKey = format(campaignDate, 'yyyy-MM');
                if (monthlySpend.has(monthKey)) {
                    monthlySpend.set(monthKey, (monthlySpend.get(monthKey) || 0) + (campaign.budget || 0));
                }
            }
        });
        
        // Formata os dados para o formato esperado pelo gráfico.
        return Array.from(monthlySpend.entries()).map(([key, spend]) => ({
            month: format(new Date(key + '-02'), 'MMM', { locale: ptBR }),
            spend,
        }));

    }, [campaigns]);

    const isLoading = isUserLoading || campaignsLoading;
    
    if (isLoading) {
        return (
          <div className="flex h-64 w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Dashboard do Anunciante</h1>
                    <p className="text-muted-foreground">Bem-vindo(a) ao seu centro de controle de campanhas.</p>
                </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Gasto Total (Realizado)</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">R$ {kpis.totalSpend.toLocaleString('pt-BR')}</div>
                        <p className="text-xs text-muted-foreground">Valor total investido em todas as campanhas.</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Campanhas Ativas</CardTitle>
                        <BarChart2 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{kpis.activeCampaigns}</div>
                        <p className="text-xs text-muted-foreground">de um total de {campaigns?.length || 0} campanhas criadas.</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Impressões (Estimado)</CardTitle>
                        <Eye className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{kpis.totalImpressions.toLocaleString('pt-BR')}</div>
                        <p className="text-xs text-muted-foreground">Alcance total estimado de suas campanhas.</p>
                    </CardContent>
                </Card>
            </div>
            
             <Card>
                <CardHeader>
                    <CardTitle>Gasto Mensal (Últimos 6 Meses)</CardTitle>
                    <CardDescription>Visão geral dos seus investimentos ao longo do tempo.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={{spend: {label: "Gasto", color: "hsl(var(--primary))"}}} className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                          <CartesianGrid vertical={false} />
                          <XAxis
                            dataKey="month"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                          />
                          <YAxis
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            tickFormatter={(value) => `R$${value / 1000}k`}
                          />
                           <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent indicator="dot" />}
                            />
                          <Bar dataKey="spend" fill="var(--color-spend)" radius={4} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Resumo de Campanhas Recentes</CardTitle>
                    <CardDescription>Uma visão geral das suas últimas campanhas criadas.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nome</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Período</TableHead>
                                <TableHead className="text-right">Orçamento</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {campaigns?.slice(0, 5).map(campaign => (
                                <TableRow key={campaign.id}>
                                    <TableCell className="font-medium">{campaign.name}</TableCell>
                                    <TableCell>
                                        <Badge variant={getStatusVariant(campaign.status)}>{getStatusLabel(campaign.status)}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        {isClient && campaign.startDate && campaign.endDate ? 
                                            `${format(new Date(campaign.startDate), 'dd/MM/yy', { locale: ptBR })} - ${format(new Date(campaign.endDate), 'dd/MM/yy', { locale: ptBR })}`
                                            : '...'
                                        }
                                    </TableCell>
                                    <TableCell className="text-right">R$ {(campaign.budget || 0).toLocaleString('pt-BR')}</TableCell>
                                </TableRow>
                            ))}
                            {(!campaigns || campaigns.length === 0) && (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">Nenhuma campanha criada ainda.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
