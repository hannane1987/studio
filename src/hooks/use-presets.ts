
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

  // Load local presets from localStorage on mount for anonymous users
  useEffect(() => {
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
  // CRITICAL: This query is only defined if the user is authenticated and auth is not loading.
  const presetsQuery = useMemoFirebase(() => {
    if (isUserLoading || !user || !firestore) {
      return null; // Return null during auth loading or if not authenticated.
    }
    return query(collection(firestore, `users/${user.uid}/presets`));
  }, [firestore, user, isUserLoading]);

  const { data: firestorePresets, isLoading: isFirestoreLoading } = useCollection<Preset>(presetsQuery);

  const presets = useMemo(() => {
    const userPresets = user ? firestorePresets : localPresets;
    const combined = [...defaultPresets, ...(userPresets || [])];
    const uniquePresets = Array.from(new Map(combined.map(p => [p.name, p])).values());
    return uniquePresets;
  }, [user, firestorePresets, localPresets]);
  
  const isLoading = isUserLoading || (user ? isFirestoreLoading : false);

  const addPreset = useCallback(async (newPreset: Preset) => {
    if (user) {
      // Authenticated: Save to Firestore
      await savePresetAction(newPreset);
    } else {
      // Anonymous: Save to localStorage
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
    if (user) {
      // Authenticated: Delete from Firestore
      await deletePresetAction(presetId);
    } else {
      // Anonymous: Remove from localStorage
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
