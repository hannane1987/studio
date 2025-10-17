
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
    if (!user) {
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
  }, [user]);

  // Firestore query for authenticated users.
  // CRITICAL: This query is only defined if the user is authenticated.
  const presetsQuery = useMemoFirebase(() => {
    if (firestore && user?.uid) {
      return query(collection(firestore, `users/${user.uid}/presets`));
    }
    return null; // Return null for anonymous users or when auth is loading.
  }, [firestore, user]);

  const { data: firestorePresets, isLoading: isFirestoreLoading } = useCollection<Preset>(presetsQuery);

  const presets = useMemo(() => {
    // If auth is loading, or if we're an anonymous user and local storage hasn't loaded, we have no presets yet.
    if ((isUserLoading && !user) || (!user && localPresets.length === 0)) {
        return defaultPresets;
    }

    const userPresets = user ? firestorePresets : localPresets;
    const combined = [...defaultPresets, ...(userPresets || [])];
    const uniquePresets = Array.from(new Map(combined.map(p => [p.name, p])).values());
    return uniquePresets;
  }, [user, isUserLoading, firestorePresets, localPresets]);
  
  const isLoading = user ? isFirestoreLoading : false;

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
