/**
 * CAMINHO: src/config/navigation.ts
 * FINALIDADE: Centralizar os itens de menu por perfil para fácil manutenção.
 */
export const NAV_ITEMS = {
  admin: [
    { label: "Dashboard", href: "/admin/dashboard", icon: "LayoutDashboard" },
    { label: "Usuários", href: "/admin/users", icon: "Users" },
  ],
  driver: [
    { label: "Minhas Corridas", href: "/driver/dashboard", icon: "Car" },
  ],
  passenger: [
    { label: "Início", href: "/passenger/dashboard", icon: "LayoutDashboard" },
    { label: "Meus Vouchers", href: "/passenger/vouchers", icon: "Ticket" },
  ],
  advertiser: [
    { label: "Campanhas", href: "/advertiser/dashboard", icon: "Megaphone" },
  ],
};