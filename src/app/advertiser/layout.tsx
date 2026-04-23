/**
 * CAMINHO: src/app/advertiser/layout.tsx
 */

import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { NAV_ITEMS } from "@/config/navigation";
import { RoleGuard } from "@/features/auth/components/RoleGuard";

export default function AdvertiserLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={['advertiser']}>
      <DashboardLayout navItems={NAV_ITEMS.advertiser}>
        {children}
      </DashboardLayout>
    </RoleGuard>
  );
}