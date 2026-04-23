'use client';

import { useUser } from "@/firebase";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, ProfileFormData } from "../schemas/profile.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/firebase/config";
import { doc, updateDoc } from "firebase/firestore";

export function UserProfileForm() {
  const { profile, user } = useUser();
  const { toast } = useToast();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: profile ? `${profile.firstName} ${profile.lastName || ''}`.trim() : "",
      documento: profile?.cpf || profile?.cnpj || "",
    }
  });

  const onSubmit = async (data: ProfileFormData) => {
    if (!user) return;
    
    try {
      await updateDoc(doc(db, "users", user.uid), {
        displayName: data.displayName,
        updatedAt: new Date(),
      });
      
      toast({
        title: "Perfil atualizado",
        description: "Suas informações foram salvas com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao atualizar o perfil.",
        variant: "destructive",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        placeholder="Nome"
        {...register("displayName")}
        disabled={isSubmitting}
      />
      {errors.displayName && (
        <p className="text-sm text-red-500">{errors.displayName.message}</p>
      )}
      
      <Input
        placeholder="CPF/CNPJ"
        {...register("documento")}
        disabled={isSubmitting}
      />
      {errors.documento && (
        <p className="text-sm text-red-500">{errors.documento.message}</p>
      )}
      
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Salvando..." : "Salvar Perfil"}
      </Button>
    </form>
  );
}
