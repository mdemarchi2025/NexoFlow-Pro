import { LayoutDashboard, PlusCircle, Building2, ShieldCheck } from 'lucide-react';

// Adicione esses links para testar o fluxo completo
const menuItems = [
  { name: 'Dashboard', href: '/advertiser/dashboard', icon: LayoutDashboard },
  { name: 'Nova Campanha', href: '/advertiser/campaigns/new', icon: PlusCircle },
  { name: 'Meu Perfil (Jurídico)', href: '/advertiser/profile', icon: Building2 },
  { name: 'Validação (Admin)', href: '/admin/advertiser-validation', icon: ShieldCheck },
];