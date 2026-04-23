
// User Provedor. API Route segura que busca os dados de performance de um usuário autenticado no Firestore usando o Admin SDK.

import { NextResponse, NextRequest } from 'next/server';

/**
 * GET
 * @param request
 * @returns
 */
export async function GET(
  request: NextRequest,
) {
  // Esta API foi desativada. A lógica foi movida para o lado do cliente
  // para maior resiliência e para evitar erros de permissão no servidor.
  return NextResponse.json({ error: 'Endpoint desativado. A lógica de performance agora é calculada no cliente.' }, { status: 410 });
}
