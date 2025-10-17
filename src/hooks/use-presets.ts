
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { savePresetAction, deletePresetAction } from '@/lib/actions';
import type { Preset } from '@/lib/types';
import type { WithId } from '@/firebase';

const LOCAL_STORAGE_KEY = 'renameit-presets';

const defaultPresets: WithId<Preset>[] = [
  {
    id: 'default-web-optimized',
    name: 'Web Optimized',
    settings: {
      imageFormat: 'webp',
      quality: [75],
      additionalInstructions: 'convert to webp and set quality to 75',
    }
  }
];

export function usePresets() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [localPresets, setLocalPresets] = useState<WithId<Preset>[]>([]);

  // Load local presets from localStorage on mount for anonymous/logged-out users
  useEffect(() => {
    // Only load from localStorage if the user is definitively not logged in.
    if (!user && !isUserLoading) {
      try {
        const item = window.localStorage.getItem(LOCAL_STORAGE_KEY);
        if (item) {
          const parsedItems = JSON.parse(item);
          if (Array.isArray(parsedItems)) {
            setLocalPresets(parsedItems);
          }
        }
      } catch (error) {
        console.error("Failed to load presets from localStorage", error);
      }
    }
  }, [user, isUserLoading]);

  // Firestore query for authenticated users.
  // CRITICAL: This query is only defined if the user is authenticated and not anonymous.
  const presetsQuery = useMemoFirebase(() => {
    // DO NOT create a query if:
    // 1. Auth is still loading (isUserLoading)
    // 2. There is no authenticated user (user is null)
    // 3. The user is anonymous
    if (isUserLoading || !user || user.isAnonymous) {
      return null;
    }
    // Only return a query if firestore is also available
    if (!firestore) return null;
    
    return query(collection(firestore, `users/${user.uid}/presets`));
  }, [firestore, user, isUserLoading]);


  const { data: firestorePresets, isLoading: isFirestoreLoading } = useCollection<Preset>(presetsQuery);

  const presets = useMemo(() => {
    // Determine the source of user presets based on auth state
    const userPresets = (user && !user.isAnonymous) ? firestorePresets : localPresets;
    const combined = [...defaultPresets, ...(userPresets || [])];
    const uniquePresets = Array.from(new Map(combined.map(p => [p.name, p])).values());
    return uniquePresets;
  }, [user, firestorePresets, localPresets]);
  
  const isLoading = isUserLoading || (user && !user.isAnonymous ? isFirestoreLoading : false);

  const addPreset = useCallback(async (newPreset: Preset) => {
    if (user && !user.isAnonymous) {
      // Authenticated: Save to Firestore
      await savePresetAction(newPreset);
    } else {
      // Anonymous or logged out: Save to localStorage
      const presetWithId = { ...newPreset, id: `local-${Date.now()}` };
      const updatedPresets = [...localPresets, presetWithId];
      setLocalPresets(updatedPresets);
      try {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedPresets));
      } catch (error) {
        console.error("Failed to save presets to localStorage", error);
      }
    }
  }, [user, localPresets]);

  const removePreset = useCallback(async (presetId: string) => {
    if (defaultPresets.some(p => p.id === presetId)) {
        console.warn("Cannot delete a default preset.");
        return;
    }
    if (user && !user.isAnonymous) {
      // Authenticated: Delete from Firestore
      await deletePresetAction(presetId);
    } else {
      // Anonymous or logged out: Remove from localStorage
      const updatedPresets = localPresets.filter(p => p.id !== presetId);
      setLocalPresets(updatedPresets);
      try {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedPresets));
      } catch (error) {
        console.error("Failed to save presets to localStorage", error);
      }
    }
  }, [user, localPresets]);

  return { presets, addPreset, removePreset, isPresetLoading: isLoading };
}

    