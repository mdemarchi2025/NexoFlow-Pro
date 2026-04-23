'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { collection, getDocs, query, where } from 'firebase/firestore';

import { useUser } from '@/firebase';
import { useFirestore } from '@/firebase/provider';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import { Car, User, Megaphone, Briefcase, Handshake, Loader2 } from 'lucide-react';

type ProfileType = 'driver' | 'passenger' | 'advertiser' | 'candidato' | 'investor';

type ProfileCard = {
  key: ProfileType;
  title: string;
  description: string;
  cta: string;
  href: string;
  icon: React.ReactNode;
  accentClass: string;
};

export default function PerfilPage() {
  const router = useRouter();
  const firestore = useFirestore(); // pode ser null
  const { user, profile, isUserLoading } = useUser();

  const [countsLoading, setCountsLoading] = useState(true);
  const [counts, setCounts] = useState<Record<ProfileType, number>>({
    driver: 0,
    passenger: 0,
    advertiser: 0,
    candidato: 0,
    investor: 0,
  });

  // 1) Evita usuário logado cair aqui à toa (reduz loop)
  useEffect(() => {
    if (isUserLoading) return;

    if (user && profile) {
      // já tem perfil -> vai pro roteador oficial
      router.replace('/auth-check');
    }
    // se user existe mas profile não existe, deixa no /perfil (processo de cadastro)
  }, [user, profile, isUserLoading, router]);

  const cards: ProfileCard[] = useMemo(
    () => [
      {
        key: 'driver',
        title: 'Motorista',
        description:
          'Transforme seu veículo em uma fonte de renda passiva e faça parte de um ecossistema inovador.',
        cta: 'Começar a Ganhar',
        href: '/driver/profile',
        icon: <Car className="h-5 w-5" />,
        accentClass: 'border-emerald-500/40',
      },
      {
        key: 'passenger',
        title: 'Passageiro',
        description:
          'Use seu tempo no trânsito para interagir com conteúdo, ganhar pontos e trocá-los por recompensas exclusivas.',
        cta: 'Começar a Pontuar',
        href: '/passenger/profile',
        icon: <User className="h-5 w-5" />,
        accentClass: 'border-purple-500/40',
      },
      {
        key: 'advertiser',
        title: 'Anunciante',
        description:
          'Crie e gerencie suas próprias campanhas de mídia para alcançar milhares de pessoas em movimento.',
        cta: 'Anunciar Agora',
        href: '/advertiser/profile',
        icon: <Megaphone className="h-5 w-5" />,
        accentClass: 'border-sky-500/40',
      },
      {
        key: 'candidato',
        title: 'Candidato',
        description:
          'Quer trabalhar com a gente? Cadastre-se e acompanhe oportunidades no projeto.',
        cta: 'Ver Vagas',
        href: '/careers',
        icon: <Briefcase className="h-5 w-5" />,
        accentClass: 'border-amber-500/40',
      },
      {
        key: 'investor',
        title: 'Investidor',
        description:
          'Conheça a tese, métricas e oportunidades de investimento e parceria estratégica.',
        cta: 'Conhecer Projeto',
        href: '/investors',
        icon: <Handshake className="h-5 w-5" />,
        accentClass: 'border-indigo-500/40',
      },
    ],
    []
  );

  // 2) Busca contagem por userType em /users (com guard de firestore null)
  useEffect(() => {
    let mounted = true;

    async function loadCounts() {
      // ✅ GUARD: se firestore ainda não está pronto, não faz query
      if (!firestore) {
        setCountsLoading(false);
        return;
      }

      setCountsLoading(true);

      try {
        const keys: ProfileType[] = ['driver', 'passenger', 'advertiser', 'candidato', 'investor'];
        const next: Record<ProfileType, number> = {
          driver: 0,
          passenger: 0,
          advertiser: 0,
          candidato: 0,
          investor: 0,
        };

        // Faz 1 query por tipo (simples e confiável para números pequenos)
        for (const k of keys) {
          const q = query(collection(firestore, 'users'), where('userType', '==', k));
          const snap = await getDocs(q);
          next[k] = snap.size;
        }

        if (mounted) setCounts(next);
      } catch (e) {
        console.error('[perfil] Falha ao carregar contagens:', e);
      } finally {
        if (mounted) setCountsLoading(false);
      }
    }

    loadCounts();

    return () => {
      mounted = false;
    };
  }, [firestore]);

  // UI
  return (
    <main className="min-h-screen bg-[#050B1A] text-white">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Cada perfil tem benefícios únicos.
          </h1>
          <p className="mt-3 text-white/70">
            Selecione o que melhor se adapta a você para começar.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {cards.map((c) => (
            <Card
              key={c.key}
              className={`bg-white/5 border ${c.accentClass} backdrop-blur-sm`}
            >
              <CardHeader>
                <div className="flex items-center gap-2 text-white/90">
                  {c.icon}
                  <CardTitle className="text-xl">{c.title}</CardTitle>
                </div>
                <CardDescription className="text-white/70">
                  {c.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="text-sm text-white/70">
                  {countsLoading ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Carregando usuários cadastrados...
                    </span>
                  ) : (
                    <span>
                      <strong className="text-white">{counts[c.key]}</strong> usuários cadastrados
                    </span>
                  )}
                </div>

                <Button asChild className="w-full">
                  <Link href={c.href}>{c.cta}</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-10 text-center text-sm text-white/60">
          Já tem conta?{' '}
          <Link className="text-white underline underline-offset-4" href="/login">
            Entrar
          </Link>
        </div>
      </div>
    </main>

  );
}