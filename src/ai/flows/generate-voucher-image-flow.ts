'use server';

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const GenerateVoucherImageOutputSchema = z.object({
  imageUrl: z.string(),
});

export type GenerateVoucherImageOutput = z.infer<
  typeof GenerateVoucherImageOutputSchema
>;

export async function generateVoucherImage(
  prompt: string
): Promise<GenerateVoucherImageOutput> {
  const { media } = await ai.generate({
    model: 'googleai/imagen-4.0-fast-generate-001',
    prompt,
  });

  const imageUrl = media?.url;

  if (!imageUrl) {
    throw new Error('Falha ao gerar imagem');
  }

  return { imageUrl };
}