
'use client';

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useOnboarding } from '@/hooks/use-onboarding';
import { Button } from './ui/button';
import { Lightbulb, X } from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';

interface OnboardingTooltipProps {
  tooltipId: string;
  children: ReactNode;
  title: string;
  description: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
}

export function OnboardingTooltip({
  tooltipId,
  children,
  title,
  description,
  side = 'bottom',
  align = 'start',
}: OnboardingTooltipProps) {
  const { hasBeenSeen, markAsSeen } = useOnboarding();
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Ensure component only renders logic on the client after mounting
  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  useEffect(() => {
    // Only run on the client after mounting
    if (isMounted && !hasBeenSeen(tooltipId)) {
        // A small delay can prevent it from appearing too abruptly on page load
        const timer = setTimeout(() => {
            setIsOpen(true);
        }, 500);
        return () => clearTimeout(timer);
    }
  }, [tooltipId, hasBeenSeen, isMounted]);

  const handleDismiss = () => {
    setIsOpen(false);
    markAsSeen(tooltipId);
  };

  // Do not render the Popover until the component has mounted on the client
  if (!isMounted || hasBeenSeen(tooltipId)) {
    return <>{children}</>;
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        className="z-50 max-w-xs animate-in fade-in-50"
        onEscapeKeyDown={handleDismiss}
        onInteractOutside={handleDismiss}
      >
        <div className="relative space-y-3">
            <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Lightbulb className="h-5 w-5" />
                </div>
                <div>
                    <h4 className="font-semibold text-foreground">{title}</h4>
                    <p className="mt-1 text-sm text-muted-foreground">{description}</p>
                </div>
            </div>
            <div className="flex justify-end">
                 <Button size="sm" onClick={handleDismiss}>
                    Got it
                </Button>
            </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
