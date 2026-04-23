'use client'; 

import React from 'react';

/**
 * Layout mínimo para a rota /passenger/profile.
 * A principal função é garantir a correta hierarquia de montagem do Next.js
 * e aplicar um container visual para o conteúdo.
 */
export default function PassengerProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // O container e o padding agora são gerenciados pelo DashboardLayout pai.
  // Este layout agora é apenas um pass-through para resolver o erro de build.
  return <>{children}</>;
}
