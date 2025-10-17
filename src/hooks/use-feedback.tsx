
'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';

type FeedbackCategory = 'Bug' | 'UX Issue' | 'Performance' | 'Feature Suggestion' | 'Pro Beta';

interface FeedbackContextType {
  isOpen: boolean;
  category: FeedbackCategory | null;
  openFeedbackModal: (category?: FeedbackCategory) => void;
  closeFeedbackModal: () => void;
}

const FeedbackContext = createContext<FeedbackContextType | undefined>(undefined);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState<FeedbackCategory | null>(null);

  const openFeedbackModal = useCallback((cat: FeedbackCategory = 'Bug') => {
    setCategory(cat);
    setIsOpen(true);
  }, []);

  const closeFeedbackModal = useCallback(() => {
    setIsOpen(false);
    setCategory(null);
  }, []);

  return (
    <FeedbackContext.Provider value={{ isOpen, category, openFeedbackModal, closeFeedbackModal }}>
      {children}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const context = useContext(FeedbackContext);
  if (context === undefined) {
    throw new Error('useFeedback must be used within a FeedbackProvider');
  }
  return context;
}
