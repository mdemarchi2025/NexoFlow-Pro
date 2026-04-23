'use client';

import AuthCheckPage from "../auth-check/page";

export default function DashboardPage() {
    // O AuthCheckPage agora atua como o principal portão de entrada e roteador
    // para todas as áreas autenticadas da aplicação.
    return <AuthCheckPage />;
}
