
'use client';

import { useState, useEffect, useCallback } from 'react';

const ONBOARDING_STORAGE_KEY = 'renameit-onboarding-seen';

// Helper function to safely access localStorage
const getSeenTooltipsFromStorage = (): Set<string> => {
  if (typeof window === 'undefined') {
    return new Set();
  }
  try {
    const item = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
    return item ? new Set(JSON.parse(item)) : new Set();
  } catch (error) {
    console.error('Failed to parse seen tooltips from localStorage:', error);
    return new Set();
  }
};

export function useOnboarding() {
  // Initialize state directly from localStorage
  const [seenTooltips, setSeenTooltips] = useState<Set<string>>(getSeenTooltipsFromStorage);

  const markAsSeen = useCallback((tooltipId: string) => {
    setSeenTooltips((prevSet) => {
      const newSet = new Set(prevSet);
      newSet.add(tooltipId);
      
      // Persist to localStorage
      try {
        window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(Array.from(newSet)));
      } catch (error) {
        console.error('Failed to save seen tooltips to localStorage:', error);
      }
      
      return newSet;
    });
  }, []);

  const hasBeenSeen = useCallback((tooltipId: string) => {
    return seenTooltips.has(tooltipId);
  }, [seenTooltips]);

  const resetOnboarding = useCallback(() => {
    try {
      window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
      setSeenTooltips(new Set());
    } catch (error) {
      console.error('Failed to reset onboarding state in localStorage:', error);
    }
  }, []);

  return { hasBeenSeen, markAsSeen, resetOnboarding };
}
