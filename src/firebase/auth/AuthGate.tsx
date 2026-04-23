
'use client';

// ESTE COMPONENTE FOI DESATIVADO E SERÁ REMOVIDO.
// A lógica de "portão" foi movida para o novo AuthCheckPage e para
// a lógica de carregamento dentro do FirebaseProvider para maior robustez.
// Este arquivo pode ser removido em uma limpeza futura.

import React from 'react';

export default function AuthGate({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
