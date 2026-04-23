// User Cliente. Página de extrato de ganhos do motorista.
'use client';

import { Download, Coins, Loader2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { useMemo, useState, useEffect } from "react";
import { collection, query, where } from "firebase/firestore";
import { safeToDate } from "@/lib/utils";

// Mapeamento de status para traduções (se necessário).
const statusTranslations: {[key: string]: string} = {
    Creditado: "Creditado",
    Pendente: "Pendente",
    Processando: "Processando"
};

// Mapeamento de status para variantes de cor do componente Badge.
const getStatusVariant = (status: string) => {
    switch (status) {
        case 'Creditado': return 'secondary';
        case 'Pendente': return 'destructive';
        case 'Processando': return 'default';
        default: return 'outline';
    }
}

// Constante para a conversão de pontos para Reais.
const PONTOS_PARA_BRL = 100;
const formatToBRL = (pontos: number) => (pontos / PONTOS_PARA_BRL).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });


/**
 * Página de Extrato de Ganhos do Motorista.
 * 
 * Exibe um histórico detalhado de todas as transações de pontos (prêmios)
 * do motorista, permitindo que ele acompanhe seus ganhos e o status de cada um.
 * Também apresenta KPIs (Key Performance Indicators) sobre os ganhos.
 */
export default function DriverEarningsPage() {
    const { user } = useUser();
    const firestore = useFirestore();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    // Query memoizada para buscar apenas os prêmios do motorista logado.
    const earningsQuery = useMemo(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, "Premios"), where("UID", "==", user.uid));
    }, [firestore, user]);

    // Hook para buscar os dados em tempo real.
    const { data: earningsData, isLoading, error } = useCollection(earningsQuery);

    // Memoiza o cálculo dos KPIs para evitar recálculos desnecessários.
    const kpis = useMemo(() => {
        if (!earningsData) {
            return {
                totalGanhos: 0,
                ganhosMesAtual: 0,
                pontosPendentes: 0,
            };
        }

        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        let totalGanhos = 0;
        let ganhosMesAtual = 0;
        let pontosPendentes = 0;

        earningsData.forEach(log => {
            const pontos = log.pontos || 0;
            totalGanhos += pontos;

            if (log.status === 'Pendente') {
                pontosPendentes += pontos;
            }

            // Usa `safeToDate` para converter o timestamp do Firestore de forma segura.
            const logDate = safeToDate(log.createdAt);
            if (logDate && logDate.getMonth() === currentMonth && logDate.getFullYear() === currentYear) {
                ganhosMesAtual += pontos;
            }
        });

        return { totalGanhos, ganhosMesAtual, pontosPendentes };
    }, [earningsData]);

    if (error) {
        console.error("Erro ao carregar ganhos:", error);
    }
    
    // Array de objetos para renderizar os cards de KPI de forma dinâmica.
    const kpiData = [
        { title: "Ganhos no Mês Atual", value: formatToBRL(kpis.ganhosMesAtual), description: "Valor total ganho este mês." },
        { title: "NexoPoints Pendentes", value: kpis.pontosPendentes.toLocaleString('pt-BR'), description: "Moedas aguardando processamento." },
        { title: "Ganhos Totais (Geral)", value: formatToBRL(kpis.totalGanhos), description: "Valor total desde o início." },
    ];

  return (
    <div className="space-y-6">
       <div className="grid gap-4 md:grid-cols-3">
          {kpiData.map(kpi => (
             <Card key={kpi.title}>
               <CardHeader>
                 <CardTitle className="text-sm font-medium text-muted-foreground">{kpi.title}</CardTitle>
               </CardHeader>
               <CardContent>
                {isLoading ? (
                    <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
                ) : (
                 <div className="flex items-center gap-2">
                    <Coins className="h-8 w-8 text-amber-400" />
                    <div className="text-3xl font-bold">{kpi.value}</div>
                 </div>
                )}
                 <p className="text-xs text-muted-foreground mt-2">{kpi.description}</p>
               </CardContent>
             </Card>
          ))}
       </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle>Seu Extrato de Ganhos</CardTitle>
              <CardDescription>Visualize seus ganhos por campanha e o status de cada crédito.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="outline" disabled>
                    <Download className="mr-2 h-4 w-4" /> Baixar Extrato
                </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Pontos</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                    <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                            <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                        </TableCell>
                    </TableRow>
                )}
                {!isLoading && (!earningsData || earningsData.length === 0) && (
                     <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                            Nenhum ganho registrado ainda.
                        </TableCell>
                    </TableRow>
                )}
                {!isLoading && earningsData?.map((earning) => {
                  const earningDate = safeToDate(earning.createdAt);
                  return (
                    <TableRow key={earning.id}>
                        <TableCell>{isClient && earningDate ? earningDate.toLocaleDateString('pt-BR') : '...'}</TableCell>
                        <TableCell>{earning.descricao}</TableCell>
                        <TableCell>
                        <Badge variant={getStatusVariant(earning.status || 'Pendente') as any}>
                            {statusTranslations[earning.status] || earning.status || 'Pendente'}
                        </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono text-green-500">+{earning.pontos}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
