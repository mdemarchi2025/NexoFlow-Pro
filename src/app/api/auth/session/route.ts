import { NextRequest, NextResponse } from 'next/server';
import { adminAuth } from '@/firebase/server-config';

export const dynamic = "force-dynamic";

/**
 * Cria um cookie de sessão para o usuário autenticado.
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const idToken = body.idToken;

        if (!idToken) {
            return new NextResponse(JSON.stringify({ error: 'ID token não fornecido.' }), { status: 400 });
        }

        if (!adminAuth || typeof adminAuth.createSessionCookie !== 'function') {
            console.error("[AuthAPI] Admin SDK not fully initialized.");
            return new NextResponse(JSON.stringify({ error: 'Erro de configuração do servidor.' }), { status: 500 });
        }

        const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 dias

        try {
            const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });
            const options = {
                name: 'session',
                value: sessionCookie,
                maxAge: expiresIn / 1000,
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                path: '/',
                sameSite: 'lax' as const,
            };
            
            const response = new NextResponse(JSON.stringify({ status: 'success' }), { status: 200 });
            response.cookies.set(options);
            return response;
        } catch (authError: any) {
            console.error("[AuthAPI] createSessionCookie error:", authError);
            return new NextResponse(JSON.stringify({ error: 'Falha ao criar sessão segura.' }), { status: 401 });
        }

    } catch (error: any) {
        console.error("[AuthAPI] FATAL ERROR:", error);
        return new NextResponse(JSON.stringify({ error: 'Internal server error' }), { status: 500 });
    }
}

/**
 * Invalida o cookie de sessão do usuário (Logout).
 */
export async function DELETE(request: NextRequest) {
    try {
        const response = new NextResponse(JSON.stringify({ status: 'success' }), { status: 200 });
        response.cookies.set({
            name: 'session',
            value: '',
            maxAge: 0,
            path: '/',
        });
        return response;
    } catch (error) {
        return new NextResponse(JSON.stringify({ error: 'Falha ao fazer logout.' }), { status: 500 });
    }
}
