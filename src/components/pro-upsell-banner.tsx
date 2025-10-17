
'use client';

import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { X, Sparkles } from 'lucide-react';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';

interface ProUpsellBannerProps {
  onLearnMore: () => void;
}

const BANNER_STORAGE_KEY = 'renameit-pro-banner-dismissed';

export function ProUpsellBanner({ onLearnMore }: ProUpsellBannerProps) {
  const [isVisible, setIsVisible] = useState(false);
  const firestore = useFirestore();
  const { user } = useUser();

  const logEvent = (feature: string, details?: any) => {
    if (!firestore) return;
    addDocumentNonBlocking(collection(firestore, 'analyticsEvents'), {
      feature,
      details,
      userId: user?.uid,
      timestamp: new Date(),
      route: window.location.pathname,
    });
  };

  useEffect(() => {
    try {
      const dismissed = localStorage.getItem(BANNER_STORAGE_KEY);
      if (dismissed !== 'true') {
        setIsVisible(true);
        logEvent('pro-banner-impression');
      }
    } catch (e) {
        // If localStorage is not available, show the banner
        setIsVisible(true);
        logEvent('pro-banner-impression');
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    try {
      localStorage.setItem(BANNER_STORAGE_KEY, 'true');
      logEvent('pro-banner-dismiss');
    } catch (e) {
        console.warn('Could not save banner dismissal state.');
    }
  };
  
  const handleLearnMore = () => {
    logEvent('pro-banner-click');
    onLearnMore();
  }

  if (!isVisible) {
    return null;
  }

  return (
    <div className="relative isolate flex items-center gap-x-6 overflow-hidden bg-muted/80 px-6 py-2.5 sm:px-3.5 sm:before:flex-1 rounded-lg border">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
             <p className="text-sm leading-6 text-foreground">
                <strong className="font-semibold flex items-center gap-1">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Need high-fidelity PSD or complex CAD?
                </strong>
                <svg viewBox="0 0 2 2" className="mx-2 inline h-0.5 w-0.5 fill-current" aria-hidden="true">
                    <circle cx="1" cy="1" r="1" />
                </svg>
                Pro (Beta) is coming soon with server-side power.
            </p>
             <Button
                variant="link"
                className="flex-none rounded-full px-3.5 py-1 text-sm font-semibold text-primary shadow-sm"
                onClick={handleLearnMore}
            >
                Learn more <span aria-hidden="true">&rarr;</span>
            </Button>
        </div>
        <div className="flex flex-1 justify-end">
            <Button variant="ghost" size="icon" className="-m-3 h-8 w-8" onClick={handleDismiss}>
                <span className="sr-only">Dismiss</span>
                <X className="h-5 w-5" />
            </Button>
        </div>
    </div>
  );
}
