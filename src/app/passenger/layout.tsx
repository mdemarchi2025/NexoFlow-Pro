/**
 * CAMINHO: src/app/passenger/layout.tsx
 */

import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { NAV_ITEMS } from "@/config/navigation";
import { RoleGuard } from "@/features/auth/components/RoleGuard";

export default function PassengerLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={['passenger']}>
      <DashboardLayout navItems={NAV_ITEMS.passenger}>
        {children}
      </DashboardLayout>
    </RoleGuard>
  );
}