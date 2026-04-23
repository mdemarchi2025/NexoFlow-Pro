/**
 * CAMINHO: src/features/users/schemas/profile.schema.ts
 * FINALIDADE: Garantir que os dados enviados ao Firestore estejam íntegros.
 */
import { z } from "zod";

export const profileSchema = z.object({
  displayName: z.string().min(3, "Nome muito curto"),
  phoneNumber: z.string().optional(),
  photoURL: z.string().url().optional().or(z.literal("")),
  // Campos condicionais baseados no MER
  documento: z.string().min(11, "Documento inválido").max(14), 
});

export type ProfileFormData = z.infer<typeof profileSchema>;