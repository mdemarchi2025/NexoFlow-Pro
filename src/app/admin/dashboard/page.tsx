
'use client';

import { useMemo, useEffect, useState } from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  ChartTooltip,
  ChartTooltipContent,
  ChartContainer,
} from "@/components/ui/chart"
import {
  Users,
  BarChart2,
  DollarSign,
  UserPlus,
  Loader2,
} from "lucide-react"
import { useFirestore, useCollection } from "@/firebase"
import { collection } from "firebase/firestore"
import { Badge } from "@/components/ui/badge"
import { safeToDate } from "@/lib/utils";
import { format, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const chartConfig = {
  users: {
    label: "Usuários",
    color: "hsl(var(--chart-1))",
  },
}

const statusVariantMap: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
  active: 'default',
  pending_approval: 'secondary',
  em_analise: 'secondary',
  pending_completion: 'destructive',
  rejected: 'destructive',
  suspended: 'destructive',
};

const statusLabelMap: { [key: string]: string } = {
  active: 'Ativo',
  pending_approval: 'Pendente',
  pending_completion: 'Incompleto',
  em_analise: 'Em Análise',
  rejected: 'Rejeitado',
  suspended: 'Suspenso',
};


export default function AdminDashboardPage() {
  const firestore = useFirestore();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const usersQuery = useMemo(() => firestore ? collection(firestore, "users") : null, [firestore])
  const campaignsQuery = useMemo(() => firestore ? collection(firestore, "campaigns") : null, [firestore]);
  const earningsQuery = useMemo(() => firestore ? collection(firestore, "Premios") : null, [firestore]);

  const { data: users, isLoading: loadingUsers } = useCollection(usersQuery)
  const { data: campaigns, isLoading: loadingCampaigns } = useCollection(campaignsQuery);
  const { data: earnings, isLoading: loadingEarnings } = useCollection(earningsQuery);

  const allUsers = useMemo(() => {
    if (!users) return [];
    return users.sort((a, b) => {
        const dateA = safeToDate(a.createdAt);
        const dateB = safeToDate(b.createdAt);
        if (!dateA || !dateB) return 0;
        return dateB.getTime() - dateA.getTime();
    });
  }, [users]);
  
  const chartData = useMemo(() => {
    if (!allUsers) return [];

    const monthlySignups = new Map<string, number>();
    
    // Inicializa os últimos 6 meses
    for (let i = 5; i >= 0; i--) {
        const date = subMonths(new Date(), i);
        const monthKey = format(date, 'MMM/yy', { locale: ptBR });
        monthlySignups.set(monthKey, 0);
    }
    
    // Preenche com dados reais
    allUsers.forEach(user => {
      const userDate = safeToDate(user.createdAt);
      if (userDate) {
        const monthKey = format(userDate, 'MMM/yy', { locale: ptBR });
        if (monthlySignups.has(monthKey)) {
          monthlySignups.set(monthKey, (monthlySignups.get(monthKey) || 0) + 1);
        }
      }
    });

    return Array.from(monthlySignups.entries()).map(([month, users]) => ({
      month,
      users,
    }));
  }, [allUsers]);

  const kpis = useMemo(() => {
    const totalUsers = allUsers.length;
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const newUsersThisMonth = allUsers.filter(u => {
        const userDate = safeToDate(u.createdAt);
        return userDate && userDate.getMonth() === currentMonth && userDate.getFullYear() === currentYear;
    }).length;

    const activeCampaigns = campaigns?.filter(c => c.status === 'active').length || 0;
    const totalEarnings = earnings?.reduce((sum, earn) => sum + (earn.pontos || 0), 0) || 0;
    const totalEarningsBRL = (totalEarnings / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    return { totalUsers, newUsersThisMonth, activeCampaigns, totalEarningsBRL };
  }, [allUsers, campaigns, earnings]);

  const isLoading = loadingUsers || loadingCampaigns || loadingEarnings;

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
          <h1 className="text-2xl font-bold">Dashboard do Administrador</h1>
          <p className="text-muted-foreground">
            Visão geral da plataforma NexoFlow.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpis.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              Total de usuários em todas as categorias.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Campanhas Ativas</CardTitle>
            <BarChart2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpis.activeCampaigns}</div>
            <p className="text-xs text-muted-foreground">
              de um total de {campaigns?.length || 0} campanhas.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Ganhos Distribuídos
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpis.totalEarningsBRL}</div>
            <p className="text-xs text-muted-foreground">
              Total creditado a motoristas e passageiros.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Novos Cadastros (Mês)
            </CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{kpis.newUsersThisMonth}</div>
            <p className="text-xs text-muted-foreground">
              Novos usuários este mês.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Crescimento de Usuários</CardTitle>
            <CardDescription>
              Acompanhe o número de novos usuários registrados nos últimos meses.
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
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
                    tickFormatter={(value) => `${value}`}
                  />
                   <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                    />
                  <Bar dataKey="users" fill="var(--color-users)" radius={4} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Últimos Cadastros</CardTitle>
                <CardDescription>Lista dos últimos usuários a se cadastrarem.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nome</TableHead>
                            <TableHead>Perfil</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {allUsers.slice(0, 5).map(user => (
                            <TableRow key={user.id}>
                                <TableCell className="font-medium">{`${user.firstName || ''} ${user.lastName || ''}`.trim()}</TableCell>
                                <TableCell><Badge variant="outline" className="capitalize">{user.userType}</Badge></TableCell>
                                <TableCell>
                                    <Badge variant={statusVariantMap[user.profileStatus] || 'outline'}>
                                        {statusLabelMap[user.profileStatus] || user.profileStatus}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    </div>
  )
}
