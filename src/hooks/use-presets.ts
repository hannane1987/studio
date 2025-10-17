
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, query, doc, Timestamp } from 'firebase/firestore';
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
    if (typeof window !== 'undefined' && !user && !isUserLoading) {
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
  const presetsQuery = useMemoFirebase(() => {
    // CRITICAL: DO NOT create a query if:
    // 1. Auth is still loading (isUserLoading is true)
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
    if (user && !user.isAnonymous && firestore) {
      // Authenticated: Save to Firestore
      const presetWithTimestamp = {
        ...newPreset,
        createdAt: Timestamp.now(),
      };
      const collectionRef = collection(firestore, `users/${user.uid}/presets`);
      addDocumentNonBlocking(collectionRef, presetWithTimestamp);
    } else {
      // Anonymous or logged out: Save to localStorage
      const presetWithId = { ...newPreset, id: `local-${Date.now()}` };
      const updatedPresets = [...localPresets, presetWithId];
      setLocalPresets(updatedPresets);
      try {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedPresets));
        }
      } catch (error) {
        console.error("Failed to save presets to localStorage", error);
      }
    }
  }, [user, firestore, localPresets]);

  const removePreset = useCallback(async (presetId: string) => {
    if (defaultPresets.some(p => p.id === presetId)) {
        console.warn("Cannot delete a default preset.");
        return;
    }
    if (user && !user.isAnonymous && firestore) {
      // Authenticated: Delete from Firestore
      const docRef = doc(firestore, `users/${user.uid}/presets`, presetId);
      deleteDocumentNonBlocking(docRef);
    } else {
      // Anonymous or logged out: Remove from localStorage
      const updatedPresets = localPresets.filter(p => p.id !== presetId);
      setLocalPresets(updatedPresets);
      try {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedPresets));
        }
      } catch (error) {
        console.error("Failed to save presets to localStorage", error);
      }
    }
  }, [user, firestore, localPresets]);

  return { presets, addPreset, removePreset, isPresetLoading: isLoading };
}
