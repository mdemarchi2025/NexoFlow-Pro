// src/features/admin/hooks/useAdminNotifications.ts

import { useState, useEffect } from 'react';
// Aqui importarias o teu db do firebase: import { db } from '@/lib/firebase';

export function useAdminNotifications() {
  const [notifications, setNotifications] = useState([]);

  // Simulando o "Ouvinte" do Firebase
  useEffect(() => {
    console.log("Admin: Ouvindo novas notificações de mídia...");
    // Lógica real: onSnapshot(collection(db, 'admin_notifications'), ...)
  }, []);

  return { notifications };
}