/**
 * CAMINHO: src/app/admin/profile/page.tsx 
 * (Repetir para /driver/profile, /passenger/profile, /advertiser/profile)
 * FINALIDADE: Página de visualização do perfil.
 */

import { UserProfileForm } from "@/features/users/components/UserProfileForm";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Perfil</h3>
        <p className="text-sm text-muted-foreground">
          Gerencie suas informações públicas e dados de faturamento.
        </p>
      </div>
      <UserProfileForm />
    </div>
  );
}