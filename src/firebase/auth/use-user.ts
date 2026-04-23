'use client';

import { useMemo } from 'react';
import { useAuthState } from '@/firebase/provider';
import { useDoc } from '@/firebase/firestore/use-doc';
import { doc } from 'firebase/firestore';
import type { UserProfile } from '@/types/user';

// ✅ usa o firestore singleton (não-null)
import { firestore } from '@/firebase';

export const useUser = () => {
  const { user, isUserLoading: isAuthLoading, userError } = useAuthState();

  const userDocRef = useMemo(() => {
    if (user) {
      console.log('[useUser] UID:', user.uid);
      return doc(firestore, 'users', user.uid);
    }
    return null;
  }, [user]);

  const { data: profile, isLoading: isProfileLoading, error: profileError } =
    useDoc<UserProfile>(userDocRef);

  const isLoading = isAuthLoading || (!!user && isProfileLoading);

  console.log('[useUser] resultado:', {
    userEmail: user?.email,
    uid: user?.uid,
    profile,
    isAuthLoading,
    isProfileLoading,
    userError,
    profileError,
  });

  return {
    user,
    profile,
    isUserLoading: isLoading,
    userError: userError || profileError,
  };
};