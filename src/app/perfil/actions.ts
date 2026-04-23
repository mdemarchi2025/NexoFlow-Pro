'use server';

import { adminDb } from '@/firebase/server-config';
import type { UserType } from '@/types/user';

export async function getProfileCounts(): Promise<Record<UserType, number>> {
  try {
    const usersSnapshot = await adminDb.collection('users').get();
    
    const counts = {
      driver: 0,
      passenger: 0,
      advertiser: 0,
      agency: 0,
      candidato: 0,
      collaborator: 0,
      investor: 0,
      admin: 0,
    };

    usersSnapshot.forEach(doc => {
      const user = doc.data();
      if (user.userType && counts.hasOwnProperty(user.userType)) {
        counts[user.userType as UserType]++;
      }
    });

    return counts;
  } catch (error) {
    console.error("Error getting profile counts:", error);
    // Return zeros on error to prevent breaking the client
    return {
      driver: 0,
      passenger: 0,
      advertiser: 0,
      agency: 0,
      candidato: 0,
      collaborator: 0,
      investor: 0,
      admin: 0,
    };
  }
}
