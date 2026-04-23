/**
 * CAMINHO: src/app/driver/profile/page.tsx 
 
* FINALIDADE: Perfil do Motorista com fluxo de aprovação.
 */
'use client';

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useUser } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { ProfileService } from "@/features/driver/services/driver.service";
import { uploadUserFile } from "@/features/users/services/storage.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { AvatarUpload } from "@/features/users/components/AvatarUpload"; // Reutilizando o que criamos

export default function DriverProfilePage() {
  const { user, profile } = useUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue } = useForm({
    defaultValues: {
      firstName: profile?.firstName || "",
      lastName: profile?.lastName || "",
      cpf: profile?.cpf || "",
      cnh: profile?.cnh || "", // Campo específico do motorista
      photoURL: profile?.photoURL || "",
    }
  });

  const onSubmit = async (data: any) => {
    if (!user) return;
    setLoading(true);
    try {
      await ProfileService.updateWithApproval(user.uid, data, 'driver');
      toast({ title: "Documentos enviados!", description: "Aguarde a análise da nossa equipe." });
    } catch (err) {
      toast({ title: "Erro ao enviar", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-8">
      <h1 className="text-2xl font-bold">Perfil do Motorista</h1>
      
      {/* Reutilizando o componente de upload que já configuramos para o Storage */}
      <AvatarUpload 
        userId={user?.uid || ""} 
        currentPhotoURL={profile?.photoURL}
        onUploadSuccess={(url) => setValue('photoURL', url)} 
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input {...register("firstName")} placeholder="Primeiro Nome" />
        <Input {...register("lastName")} placeholder="Sobrenome" />
        <Input {...register("cpf")} placeholder="CPF" />
        <Input {...register("cnh")} placeholder="Número da CNH" />
        
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : "Enviar para Aprovação"}
        </Button>
      </form>
    </div>
  );
}