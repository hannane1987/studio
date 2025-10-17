
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Mail, Link as LinkIcon, AlertTriangle } from 'lucide-react';
import { logAnalyticsEventAction } from '@/lib/actions';
import Link from 'next/link';

interface ProBetaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProBetaModal({ isOpen, onClose }: ProBetaModalProps) {
  const [email, setEmail] = useState('');
  const [hasSubscribed, setHasSubscribed] = useState(false);
  const { toast } = useToast();

  const handleSubscribe = () => {
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      logAnalyticsEventAction({
        feature: 'pro-notify-me-submit',
        details: { email }
      });
      setHasSubscribed(true);
      toast({
        title: "You're on the list!",
        description: "We'll notify you when Pro (Beta) is available.",
      });
    } else {
      toast({
        variant: "destructive",
        title: "Invalid Email",
        description: "Please enter a valid email address.",
      });
    }
  };
  
  const handleOpenFeedback = () => {
    // This is a placeholder. In a real app, this would trigger a feedback modal.
    logAnalyticsEventAction({ feature: 'pro-suggest-file-click' });
    toast({
        title: "Feedback Modal Triggered",
        description: "In a real app, a feedback modal pre-filled for 'Pro Beta interest' would open."
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-2xl">Pro (Beta) is Coming Soon</span>
          </DialogTitle>
          <DialogDescription className="pt-2">
            Advanced conversions for large PSD and complex DWG/DXF files are in development. Today, small PSD (RGB, 8‑bit) and 2D DXF files run 100% in your browser.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-6">
          {!hasSubscribed ? (
            <div className="space-y-2">
              <Label htmlFor="email-notify">Get notified when it's ready</Label>
              <div className="flex gap-2">
                <Input
                  id="email-notify"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Button onClick={handleSubscribe}><Mail className="mr-2 h-4 w-4" /> Notify Me</Button>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-green-50 border border-green-200 rounded-md text-center">
                 <p className="text-sm font-medium text-green-800">Thank you! We'll be in touch.</p>
            </div>
          )}

          <div className="text-center">
            <Button variant="link" onClick={handleOpenFeedback}>
              <LinkIcon className="mr-2 h-4 w-4" />
              Suggest a sample file or format
            </Button>
          </div>
        </div>

        <DialogFooter className="!justify-start text-xs text-muted-foreground bg-muted/50 p-3 rounded-md">
             <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 mt-0.5 text-amber-500"/>
                <p>
                    Pro (Beta) may use a secure cloud processor; your files remain private and are auto-deleted after processing. Details will be shown before any job runs.
                </p>
            </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

    