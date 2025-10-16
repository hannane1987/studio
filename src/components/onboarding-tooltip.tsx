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

  // Use an effect to open the tooltip only after the component has mounted
  // and if it hasn't been seen before. This avoids server/client mismatches.
  useEffect(() => {
    // Only run on the client
    if (typeof window !== 'undefined' && !hasBeenSeen(tooltipId)) {
        // A small delay can prevent it from appearing too abruptly on page load
        const timer = setTimeout(() => {
            setIsOpen(true);
        }, 500);
        return () => clearTimeout(timer);
    }
  }, [tooltipId, hasBeenSeen]);

  const handleDismiss = () => {
    setIsOpen(false);
    markAsSeen(tooltipId);
  };

  // The Popover is only rendered on the client, and its `open` state is controlled.
  // When `hasBeenSeen` is true, we don't even need to render the popover.
  if (typeof window === 'undefined' || hasBeenSeen(tooltipId)) {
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
