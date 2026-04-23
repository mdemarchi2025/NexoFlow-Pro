
'use client';

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  LogOut,
  Settings,
  ShieldAlert,
  BarChart2,
  DollarSign,
  ClipboardList,
  FolderCog,
  Briefcase,
  HelpCircle,
  ChevronDown,
  FileText,
  Warehouse,
  ShoppingBag,
  PlayCircle,
  Library,
  Loader2,
  Menu,
  Trophy,
  QrCode,
  Star,
  Award,
  SlidersHorizontal,
  Mail,
} from "lucide-react";

import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Logo } from "@/components/icons";
import { useUser } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { revokeSession } from "@/services/user-service";
import { useTawkTo } from "@/hooks/useTawkTo";

/**
 * Retorna os itens de navegação da barra lateral com base no tipo de usuário.
 * Esta função centraliza a lógica de quais links cada perfil pode ver.
 * @param {string | undefined} userType - O tipo de perfil do usuário (ex: 'admin', 'driver').
 * @returns {Array<Object>} Uma lista de objetos de item de navegação.
 */
const getNavItems = (userType: string | undefined) => {
    const baseAdminItems = [
        { href: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
        { href: "/admin/users", icon: Users, label: "Usuários" },
        { href: "/admin/campaigns", icon: BarChart2, label: "Campanhas" },
        { href: "/admin/email-blast", icon: Mail, label: "E-mail Marketing" },
    ];
    
    const settingsAdminItems = [
        { href: "/admin/campaign-pricing", icon: ClipboardList, label: "Precificação" },
        { href: "/admin/platform-rules", icon: FolderCog, label: "Regras da Plataforma" },
        { href: "/admin/driver-plans", icon: Award, label: "Planos de Motorista" },
        { href: "/admin/rule-engine", icon: SlidersHorizontal, label: "Motor de Regras" },
        { href: "/docs", icon: FileText, label: "Documentação" },
    ];

    switch (userType) {
        case 'admin':
            return [...baseAdminItems, ...settingsAdminItems];
        case 'collaborator':
            return baseAdminItems;
        case 'driver':
             return [
                { href: "/driver/dashboard", icon: LayoutDashboard, label: "Painel" },
                { href: "/driver/display", icon: PlayCircle, label: "Média-Play" },
                { href: "/driver", icon: Briefcase, label: "Central de Serviços" },
                { href: "/driver/earnings", icon: DollarSign, label: "Meus Ganhos" },
                { href: "/gamification", icon: Trophy, label: "Gamificação" },
                { href: "/driver/qrcode", icon: QrCode, label: "Meu QR Code" },
                { href: "/driver/profile", icon: Users, label: "Meu Perfil" },
                { href: "/driver/notices", icon: ShieldAlert, label: "Avisos" },
                { href: "https://forms.office.com/r/u669pLceDG", icon: FileText, label: "Pesquisas" },
             ];
        case 'advertiser':
            return [
                { href: "/advertiser/dashboard", icon: LayoutDashboard, label: "Dashboard" },
                { href: "/advertiser/campaigns", icon: BarChart2, label: "Campanhas" },
                { href: "/advertiser/shop-vouchers", icon: ShoppingBag, label: "ShopVouchers"},
                { href: "/advertiser/pricing", icon: DollarSign, label: "Precificação" },
                { href: "/advertiser/profile", icon: Users, label: "Meu Perfil" },
                { href: "/advertiser/notices", icon: ShieldAlert, label: "Avisos" },
                { href: "https://forms.office.com/r/SWHtNMjRkz", icon: FileText, label: "Pesquisas" },
            ];
        case 'agency':
            return [
                { href: "/agency/dashboard", icon: LayoutDashboard, label: "Dashboard" },
                { href: "/agency/clients", icon: Briefcase, label: "Clientes" },
                { href: "/agency/campaigns", icon: BarChart2, label: "Campanhas" },
                { href: "/agency/pricing", icon: DollarSign, label: "Precificação" },
                { href: "/agency/profile", icon: Users, label: "Meu Perfil" },
                { href: "/agency/notices", icon: ShieldAlert, label: "Avisos" },
            ];
        case 'passenger':
            return [
                { href: "/passenger/dashboard", icon: LayoutDashboard, label: "Painel" },
                { href: "/passenger/campaigns", icon: BarChart2, label: "Campanhas" },
                { href: "/passenger/shop-vouchers", icon: ShoppingBag, label: "Vouchers" },
                { href: "/gamification", icon: Trophy, label: "Gamificação" },
                { href: "/passenger/qrcode", icon: QrCode, label: "Meu QR Code" },
                { href: "/passenger/profile", icon: Users, label: "Meu Perfil" },
                { href: "/passenger/notices", icon: ShieldAlert, label: "Avisos" },
            ];
        default:
            return [];
    }
};


/**
 * Layout principal para todas as seções autenticadas da aplicação (dashboards).
 * Este componente gerencia a barra lateral de navegação, o cabeçalho superior e o estado
 * de autenticação do usuário, garantindo que apenas usuários logados e com perfil
 * possam acessar as páginas internas.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Hooks para obter informações de rota e navegação.
  const pathname = usePathname();
  const router = useRouter();
  
  // Hook customizado para obter o usuário do Auth, o perfil do Firestore e o estado de carregamento.
  const { user, profile, isUserLoading } = useUser();
  const { toast } = useToast();

  // Define o nome de exibição para o chat e cabeçalho, com fallbacks seguros.
  const displayName = profile ? `${profile.firstName} ${profile.lastName}`.trim() : (user?.email || 'Usuário');

  const isDriverSection = pathname.startsWith('/driver');

  // Carrega o widget de chat do motorista
  useTawkTo(
    '69178da7f0cd89195c96c601',
    '1ja202m37', // ID específico do motorista
    {
      name: displayName,
      email: user?.email || '',
    },
    !!user && isDriverSection
  );

  // Carrega o widget de chat genérico para todas as outras seções
  useTawkTo(
    '69178da7f0cd89195c96c601',
    '1ja228ggg', // ID genérico
    {
      name: displayName,
      email: user?.email || '',
    },
    !!user && !isDriverSection
  );


  /**
   * Função para lidar com o logout do usuário.
   * Invoca a Server Action para revogar a sessão e redireciona para a página inicial.
   */
  const handleLogout = async () => {
    try {
      await revokeSession(); // Chama a server action para invalidar a sessão no backend.
      router.push("/");
      toast({
        title: "Logout Realizado",
        description: "Você foi desconectado com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível fazer logout. Tente novamente.",
      });
    }
  };
  
    // Tela de carregamento exibida enquanto o estado de autenticação ou o perfil do Firestore estão sendo verificados.
    // Isso previne o acesso a páginas protegidas antes da confirmação da sessão.
    if (isUserLoading || !profile) {
      return (
         <div className="flex h-screen w-full items-center justify-center bg-background">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className='text-muted-foreground'>Carregando painel...</p>
            </div>
         </div>
      );
    }

    // Obtém os itens de navegação corretos para o tipo de usuário do perfil.
    const navItems = getNavItems(profile?.userType);

    return (
      // O `SidebarProvider` envolve a aplicação para gerenciar o estado da barra lateral (aberta/fechada).
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader>
            <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg">
              <Logo className="h-6 w-6 text-sidebar-primary" />
              <span className="font-headline text-sidebar-primary-foreground">NexoFlow</span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {navItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={!item.href.startsWith('http') && pathname.startsWith(item.href)}
                    >
                      {item.href.startsWith('http') ? (
                        <a href={item.href} rel="noopener noreferrer">
                          <item.icon />
                          <span>{item.label}</span>
                        </a>
                      ) : (
                        <Link href={item.href}>
                          <item.icon />
                          <span>{item.label}</span>
                        </Link>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
           <SidebarFooter>
             <SidebarMenu>
               <SidebarMenuItem>
                 <SidebarMenuButton onClick={() => router.push('/support')}>
                   <HelpCircle />
                   <span>Suporte</span>
                 </SidebarMenuButton>
               </SidebarMenuItem>
             </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="flex flex-col">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
             <div className="flex items-center gap-4">
                <SidebarTrigger className="md:hidden" />
                <h1 className="text-xl font-semibold tracking-tight hidden md:block">Olá, {profile?.firstName}</h1>
             </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={profile?.photoURL || `https://i.pravatar.cc/150?u=${user?.uid}`} alt={displayName || 'User'} />
                    <AvatarFallback>{displayName?.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span className="hidden md:inline">{displayName}</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push(`/${profile.userType}/profile`)}>
                  <Users className="mr-2 h-4 w-4" />
                  <span>Perfil</span>
                </DropdownMenuItem>
                {profile?.userType === 'admin' && (
                     <DropdownMenuItem onClick={() => router.push('/admin/setup')}>
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Setup do Admin</span>
                    </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sair</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>
          <main className="flex-1 overflow-y-auto">
            <div className="p-4 md:p-6 lg:p-8">
              {children}
            </div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    );
}
