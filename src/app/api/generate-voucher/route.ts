import { NextRequest, NextResponse } from 'next/server';
import { ai } from '@/ai/genkit';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const prompt = body?.prompt as string | undefined;

    if (!prompt || !prompt.trim()) {
      return NextResponse.json(
        { error: 'Prompt é obrigatório.' },
        { status: 400 }
      );
    }

    const { media } = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: `
        Crie uma imagem de marketing para um voucher com base na seguinte descrição:
        "${prompt}"

        Requisitos:
        - Estilo limpo e moderno
        - Iluminação profissional de estúdio
        - Foco claro no produto ou serviço
        - Formato ideal para uso em um card digital
      `,
    });

    const imageUrl = media?.url;

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'A API de imagem não retornou uma URL.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ imageUrl }, { status: 200 });
  } catch (err) {
    console.error('Erro em /api/generate-voucher:', err);
    return NextResponse.json(
      { error: 'Erro interno ao gerar imagem.' },
      { status: 500 }
    );
  }
}