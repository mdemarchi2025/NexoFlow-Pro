/**
 * CAMINHO: src/app/driver/layout.tsx
 */

import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { NAV_ITEMS } from "@/config/navigation";
import { RoleGuard } from "@/features/auth/components/RoleGuard";

export default function DriverLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={['driver']}>
      <DashboardLayout navItems={NAV_ITEMS.driver}>
        {children}
      </DashboardLayout>
    </RoleGuard>
  );
}