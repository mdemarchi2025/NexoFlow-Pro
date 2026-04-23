
// User Cliente. Página de gamificação, onde o usuário pode ver seu progresso, missões, ranking e recompensas.
"use client";

import { useState, useMemo, useEffect } from 'react';
import { Award, Gift, History, Star, Trophy, Users, ArrowLeft, Fuel, Loader2, CheckCircle, UserPlus, Car, Edit, Music, Utensils, Coffee } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { safeToDate } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';


// --- Níveis de Gamificação ---
const levels = [
    { name: "Iniciante Nexo", minPoints: 0 },
    { name: "Operador Nexo", minPoints: 2500 },
    { name: "Especialista Nexo", minPoints: 5000 },
    { name: "Mestre Nexo", minPoints: 10000 },
];

const getLevelInfo = (totalPoints: number) => {    
    const currentLevel = [...levels].reverse().find(l => totalPoints >= l.minPoints) || levels[0];
    const currentLevelIndex = levels.findIndex(l => l.name === currentLevel.name);
    const nextLevel = levels[currentLevelIndex + 1];

    if (!nextLevel) {
        return {
            level: currentLevel.name,
            progress: 100,
            currentPoints: totalPoints,
            nextLevelPoints: totalPoints
        };
    }

    const pointsInLevel = totalPoints - currentLevel.minPoints;
    const pointsForNextLevel = nextLevel.minPoints - currentLevel.minPoints;
    const progressPercentage = (pointsInLevel / pointsForNextLevel) * 100;

    return {
        level: currentLevel.name,
        progress: progressPercentage,
        currentPoints: totalPoints,
        nextLevelPoints: nextLevel.minPoints
    };
};

// --- Mock Data ---
const mockRanking = [
  { id: 'user1', rank: 1, name: 'Helena S.', points: 15200, avatar: 'https://i.pravatar.cc/150?u=user1' },
  { id: 'user2', rank: 2, name: 'Ricardo P.', points: 12100, avatar: 'https://i.pravatar.cc/150?u=user2' },
  { id: 'user3', rank: 3, name: 'Juliana M.', points: 9800, avatar: 'https://i.pravatar.cc/150?u=user3' },
  { id: 'user4', rank: 4, name: 'Fernando B.', points: 8500, avatar: 'https://i.pravatar.cc/150?u=user4' },
];

const driverRewards = [
  { id: 'reward-fuel', title: 'Vale-Combustível R$50', points: 5000, imageUrl: 'https://images.unsplash.com/photo-1617153299941-a189a69a4e33?ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxmdWVsJTIwcHVtcHxlbnwwfHx8fDE3NTk3MDQwMDB8MA&ixlib=rb-4.1.0&w=400', imageHint: "bomba combustível" },
  { id: 'reward-wash', title: 'Lavagem Completa', points: 2500, imageUrl: 'https://images.unsplash.com/photo-1607955594326-04d87c140BC0?ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxjYXIlMjB3YXNofGVufDB8fHx8fDE3NTk3MDQwMDB8MA&ixlib=rb-4.1.0&w=400', imageHint: "lava rápido" },
  { id: 'reward-oil', title: 'Troca de Óleo', points: 10000, imageUrl: 'https://images.unsplash.com/photo-1627866418388-a32431056a07?ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxjYXIlMjBtYWludGVuYW5jZXxlbnwwfHx8fDE3NTk3MDQwMDB8MA&ixlib=rb-4.1.0&w=400', imageHint: "manutenção carro" },
  { id: 'reward-food-driver', title: 'Voucher iFood R$50', points: 5000, imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxmb29kJTIwZGVsaXZlcnl8ZW58MHx8fHwxNzU5NzA0MDAwfDA&ixlib=rb-4.1.0&w=400', imageHint: "entrega comida" },
];

const passengerRewards = [
  { id: 'reward-food-passenger', title: 'Voucher iFood R$25', points: 3000, imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxmb29kJTIwZGVsaXZlcnl8ZW58MHx8fHwxNzU5NzA0MDAwfDA&ixlib=rb-4.1.0&w=400', imageHint: "entrega comida" },
  { id: 'reward-ride', title: 'Crédito de R$10 em Corridas', points: 1000, imageUrl: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwyfHxncmFkaWVudCUyMGNvbG9yfGVufDB8fHx8MTc1OTcwNDYwMHww&ixlib=rb-4.1.0&w=400', imageHint: "gradiente cor" },
  { id: 'reward-streaming', title: '1 Mês de Streaming de Música', points: 2000, imageUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMHN0cmVhbWluZ3xlbnwwfHx8fDE3NTk3MDQ2MDB8MA&ixlib=rb-4.1.0&w=400', imageHint: "música streaming" },
  { id: 'reward-coffee', title: 'Café Grátis em Parceiros', points: 500, imageUrl: 'https://images.unsplash.com/photo-1511920183303-533b63a35b2e?ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxjYWZlJTIwY29mZmVlfGVufDB8fHx8MTc1OTcwNDYwMHww&ixlib=rb-4.1.0&w=400', imageHint: "café cafeteria" },
];


export default function GamificationPage() {
  const [activeTab, setActiveTab] = useState("progresso");
  const router = useRouter();
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);
  
  const { user, profile, isUserLoading } = useUser();
  const firestore = useFirestore();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const premiosQuery = useMemo(() => {
      if (!firestore || !user) return null;
      return query(collection(firestore, "Premios"), where("UID", "==", user.uid));
  }, [firestore, user]);

  const { data: premiosLogs, isLoading: isPremiosLoading } = useCollection(premiosQuery);

  const totalPoints = useMemo(() => {
    if (!premiosLogs) return 0;
    return premiosLogs.reduce((acc, log) => acc + (log.pontos || 0), 0);
  }, [premiosLogs]);

  const levelInfo = getLevelInfo(totalPoints);
  
  const missions = useMemo(() => {
    const referrals = profile?.referralsCount || 0;
    
    if (profile?.userType === 'driver') {
        return [
            { 
                id: 'mission-driver-passenger-referral', 
                title: "Indique 1 Passageiro", 
                status: referrals > 0 ? "concluída" : "em andamento", 
                progress: referrals > 0 ? 100 : 0, 
                progressLabel: referrals > 0 ? 'Missão Concluída!' : 'Nenhuma indicação',
                icon: <UserPlus className="h-6 w-6 text-green-500" /> 
            },
            { 
                id: 'mission-driver-driver-referral', 
                title: "Indique 1 Motorista", 
                status: "em andamento", 
                progress: 0, 
                progressLabel: 'Nenhuma indicação',
                icon: <Car className="h-6 w-6 text-blue-500" /> 
            },
        ];
    }
    
    if (profile?.userType === 'passenger') {
        const surveysCompleted = premiosLogs?.filter(log => log.descricao.toLowerCase().includes("pesquisa")).length || 0;
        const campaignsCompleted = premiosLogs?.filter(log => log.descricao.toLowerCase().includes("campanha")).length || 0;
        const campaignGoal = 50;
        
        return [
             { 
                id: 'mission-passenger-referral', 
                title: "Indique 1 Amigo", 
                status: referrals > 0 ? "concluída" : "em andamento", 
                progress: referrals > 0 ? 100 : 0,
                progressLabel: referrals > 0 ? 'Missão Concluída!' : 'Nenhuma indicação',
                icon: <UserPlus className="h-6 w-6 text-green-500" /> 
            },
            { 
                id: 'mission-passenger-driver-referral', 
                title: "Indique 1 Motorista", 
                status: "em andamento", // Lógica futura de validação
                progress: 0,
                progressLabel: "Indique e ganhe bônus!",
                icon: <Car className="h-6 w-6 text-blue-500" /> 
            },
            { 
                id: 'mission-passenger-survey', 
                title: `Pesquisas Concluídas`, 
                status: surveysCompleted > 0 ? "concluída" : "em andamento", 
                progress: surveysCompleted > 0 ? 100 : 0,
                progressLabel: `${surveysCompleted} Concluída(s)`,
                icon: <Edit className="h-6 w-6 text-yellow-500" /> 
            },
            { 
                id: 'mission-passenger-campaign', 
                title: `Complete ${campaignGoal} Campanhas no Mês`,
                status: campaignsCompleted >= campaignGoal ? "concluída" : "em andamento", 
                progress: (campaignsCompleted / campaignGoal) * 100,
                progressLabel: `${campaignsCompleted}/${campaignGoal} Concluídas`,
                icon: <Award className="h-6 w-6 text-blue-500" /> 
            },
        ];
    }
    
    return []; // Retorna array vazio para outros tipos de usuário ou enquanto carrega
  }, [profile, premiosLogs]);

  const fullRanking = useMemo(() => {
    if (!user || !profile) return mockRanking;
    const currentUserRank = {
      id: user.uid,
      rank: 0, // Será recalculado
      name: `${profile.firstName} ${profile.lastName.charAt(0)}.`,
      points: totalPoints,
      avatar: profile.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`
    };
    return [...mockRanking, currentUserRank]
        .sort((a, b) => b.points - a.points)
        .map((player, index) => ({ ...player, rank: index + 1 }));
  }, [user, profile, totalPoints]);

  const rewards = useMemo(() => {
      if (profile?.userType === 'driver') {
          return driverRewards;
      }
      // O padrão é mostrar as recompensas do passageiro
      return passengerRewards;
  }, [profile?.userType]);

  const handleRedeem = (rewardPoints: number, rewardTitle: string) => {
    if (totalPoints < rewardPoints) {
        toast({
            variant: "destructive",
            title: "Pontos Insuficientes",
            description: "Continue completando missões para resgatar esta recompensa.",
        });
    } else {
        toast({
            title: "Recompensa Resgatada!",
            description: `Você resgatou "${rewardTitle}". Em breve você receberá as instruções por e-mail.`,
        });
    }
  };

  const isLoading = isUserLoading || isPremiosLoading;
  
  if (isLoading) {
    return (
        <div className="flex h-64 w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    )
  }


  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-primary to-secondary text-primary-foreground border-none">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className='flex items-center gap-2'>
              <Trophy className="h-8 w-8" />
              <div>
                <CardTitle className="text-2xl">
                  Programa de Gamificação NexoFlow
                </CardTitle>
                <CardDescription className="text-primary-foreground/80">
                  Acumule "Energia Nexo", suba de nível e ganhe recompensas exclusivas!
                </CardDescription>
              </div>
            </div>
            <Button variant="outline" className='bg-transparent text-primary-foreground hover:bg-primary-foreground/10' onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
            </Button>
          </div>
        </CardHeader>
      </Card>

      {profile?.userType === 'driver' && (
        <Card className="bg-amber-50 border-amber-400 dark:bg-amber-900/20 dark:border-amber-600">
            <CardHeader className="flex flex-row items-center gap-4">
            <Fuel className="h-10 w-10 text-amber-500" />
            <div>
                <CardTitle className="text-amber-700 dark:text-amber-400">Desafio do Mês: Tanque Cheio!</CardTitle>
                <CardDescription className="text-amber-600 dark:text-amber-500">
                Os 10 primeiros motoristas a baterem a meta de indicações este mês concorrem a 1 tanque de combustível (até 50 litros). Acelere!
                </CardDescription>
            </div>
            </CardHeader>
        </Card>
      )}

      {profile?.userType === 'passenger' && (
        <Card className="bg-emerald-50 border-emerald-400 dark:bg-emerald-900/20 dark:border-emerald-600">
            <CardHeader className="flex flex-row items-center gap-4">
            <Gift className="h-10 w-10 text-emerald-500" />
            <div>
                <CardTitle className="text-emerald-700 dark:text-emerald-400">Desafio do Passageiro: Vale Presente!</CardTitle>
                <CardDescription className="text-emerald-600 dark:text-emerald-500">
                Acumule 500 Pontos este mês e troque por vale-presentes incríveis em nossos parceiros.
                </CardDescription>
            </div>
            </CardHeader>
        </Card>
      )}
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <ScrollArea className="w-full whitespace-nowrap">
            <TabsList className="inline-flex h-auto">
              <TabsTrigger value="progresso">Meu Progresso</TabsTrigger>
              <TabsTrigger value="missoes">Missões</TabsTrigger>
              <TabsTrigger value="ranking">Ranking</TabsTrigger>
              <TabsTrigger value="recompensas">Recompensas</TabsTrigger>
              <TabsTrigger value="historico">Histórico</TabsTrigger>
            </TabsList>
          <ScrollBar orientation="horizontal" className="invisible" />
        </ScrollArea>
        
        {/* Aba de Progresso */}
        <TabsContent value="progresso">
          <Card className="shadow-md border-t-4 border-blue-500">
            <CardHeader>
              <CardTitle>Seu Nível Atual</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="inline-block bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 font-bold py-2 px-4 rounded-full text-lg">
                  {levelInfo.level}
                </div>
                <p className="text-5xl font-bold mt-2">{totalPoints.toLocaleString()} <span className="text-2xl text-muted-foreground">Pontos</span></p>
              </div>
              <div>
                <div className="flex justify-between text-sm text-muted-foreground mb-1">
                  <span>Progresso para o próximo nível</span>
                  <span>{levelInfo.currentPoints.toLocaleString()} / {levelInfo.nextLevelPoints.toLocaleString()}</span>
                </div>
                <Progress value={levelInfo.progress} className="h-3" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Aba de Missões */}
        <TabsContent value="missoes">
          <Card className="shadow-md border-t-4 border-yellow-500">
            <CardHeader><CardTitle>Suas Missões Atuais</CardTitle></CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {missions.map(mission => (
                <Card key={mission.id} className={mission.status === 'concluída' ? 'bg-green-50 dark:bg-green-900/20' : 'bg-card'}>
                  <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                    {mission.icon}
                    <CardTitle className="text-base">{mission.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>{mission.progressLabel || (mission.status === 'concluída' ? 'Concluída!' : 'Em andamento')}</span>
                      <span>{Math.round(mission.progress)}%</span>
                    </div>
                    <Progress value={mission.progress} className="h-2" />
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Aba de Ranking */}
        <TabsContent value="ranking">
           <Card className="shadow-md border-t-4 border-green-500">
            <CardHeader>
              <CardTitle>Ranking de Pontos</CardTitle>
              <CardDescription>Veja sua posição entre os melhores da plataforma.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">Rank</TableHead>
                    <TableHead>Usuário</TableHead>
                    <TableHead className="text-right">Pontos</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fullRanking.map((player) => (
                    <TableRow key={player.id} className={cn(player.id === user?.uid && "bg-primary/10")}>
                      <TableCell className="font-bold text-lg text-center">{player.rank}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={player.avatar} />
                            <AvatarFallback>{player.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{player.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-lg">{player.points.toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

         {/* Aba de Recompensas */}
        <TabsContent value="recompensas">
          <Card className="shadow-md border-t-4 border-purple-500">
            <CardHeader>
                <CardTitle>Catálogo de Recompensas</CardTitle>
                <CardDescription>Use seus NexoPoints para resgatar prêmios incríveis!</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {rewards.map((reward) => {
                const canRedeem = totalPoints >= reward.points;
                return (
                  <Card key={reward.id} className="flex flex-col">
                    <div className="relative aspect-video w-full overflow-hidden rounded-t-lg">
                      <Image src={reward.imageUrl} alt={reward.title} fill className="object-cover" data-ai-hint={reward.imageHint} />
                       {!canRedeem && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <p className="text-white font-bold text-sm bg-black/70 px-3 py-1 rounded-full">Faltam {reward.points - totalPoints} pontos</p>
                          </div>
                       )}
                    </div>
                    <CardHeader>
                      <CardTitle>{reward.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                      <p className="text-lg font-bold text-primary">{reward.points.toLocaleString()} Pontos</p>
                    </CardContent>
                    <CardFooter>
                      <Button className="w-full" onClick={() => handleRedeem(reward.points, reward.title)} disabled={!canRedeem}>
                        {canRedeem ? "Resgatar Recompensa" : "Pontos Insuficientes"}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Aba de Histórico */}
        <TabsContent value="historico">
          <Card className="shadow-md border-t-4 border-red-500">
            <CardHeader><CardTitle>Seu Histórico de Pontos</CardTitle></CardHeader>
            <CardContent>
               <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Ação</TableHead>
                    <TableHead className="text-right">Pontos</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!premiosLogs || premiosLogs.length === 0 ? (
                      <TableRow>
                          <TableCell colSpan={3} className="h-24 text-center">Nenhum ponto ganho ainda. Complete missões e indique amigos para começar!</TableCell>
                      </TableRow>
                  ) : (
                    premiosLogs.map(item => {
                      const itemDate = safeToDate(item.createdAt);
                      return (
                        <TableRow key={item.id}>
                          <TableCell>{isClient && itemDate ? itemDate.toLocaleDateString('pt-BR') : '...'}</TableCell>
                          <TableCell>{item.descricao}</TableCell>
                          <TableCell className="text-right font-mono text-green-500">+{item.pontos}</TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
