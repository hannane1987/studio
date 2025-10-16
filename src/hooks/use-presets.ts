
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { savePresetAction, deletePresetAction } from '@/lib/actions';
import type { Preset } from '@/lib/types';
import type { WithId } from '@/firebase';

const LOCAL_STORAGE_KEY = 'renameit-presets';

export function usePresets() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [localPresets, setLocalPresets] = useState<WithId<Preset>[]>([]);

  // Load local presets from localStorage on mount
  useEffect(() => {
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
  }, []);

  // Firestore query for authenticated users
  const presetsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, `users/${user.uid}/presets`));
  }, [firestore, user]);

  const { data: firestorePresets, isLoading: isFirestoreLoading } = useCollection<Preset>(presetsQuery);

  const presets = user ? firestorePresets : localPresets;
  const isLoading = user ? isFirestoreLoading : false;

  const addPreset = useCallback(async (newPreset: Preset) => {
    if (user) {
      // Authenticated: Save to Firestore
      await savePresetAction(newPreset);
      // Data will be updated by the useCollection hook automatically
    } else {
      // Anonymous: Save to localStorage
      const presetWithId = { ...newPreset, id: `local-${Date.now()}` };
      const updatedPresets = [...localPresets, presetWithId];
      setLocalPresets(updatedPresets);
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedPresets));
    }
  }, [user, localPresets]);

  const removePreset = useCallback(async (presetId: string) => {
    if (user) {
      // Authenticated: Delete from Firestore
      await deletePresetAction(presetId);
      // Data will be updated by the useCollection hook automatically
    } else {
      // Anonymous: Remove from localStorage
      const updatedPresets = localPresets.filter(p => p.id !== presetId);
      setLocalPresets(updatedPresets);
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedPresets));
    }
  }, [user, localPresets]);

  return { presets, addPreset, removePreset, isPresetLoading: isLoading };
}
