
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
import { Sparkles, Mail, Link as LinkIcon, Info } from 'lucide-react';
import Link from 'next/link';
import { useFeedback } from '@/hooks/use-feedback';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';

interface ProBetaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProBetaModal({ isOpen, onClose }: ProBetaModalProps) {
  const [email, setEmail] = useState('');
  const [hasSubscribed, setHasSubscribed] = useState(false);
  const { toast } = useToast();
  const { openFeedbackModal } = useFeedback();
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

  const handleSubscribe = () => {
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      logEvent('pro-modal-notify-me-submit', { email });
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
    logEvent('pro-modal-suggest-file-click');
    openFeedbackModal('Format/Feature Request');
    onClose(); // Close the current modal
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="h-6 w-6 text-primary" />
            <span>Pro (Beta) — Advanced conversions</span>
          </DialogTitle>
          <DialogDescription className="pt-2 text-base">
            Advanced support for large PSDs (CMYK, 16-bit) and complex DWG/DXF files is coming soon. Pro features will use a secure cloud processor with upfront pricing and automatic file deletion after processing.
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

          <div>
            <Button variant="link" className="p-0 h-auto" onClick={handleOpenFeedback}>
              <LinkIcon className="mr-2 h-4 w-4" />
              Suggest a sample file or format
            </Button>
          </div>
        </div>

        <DialogFooter className="!justify-start text-xs text-muted-foreground bg-muted/50 p-3 rounded-md flex-col items-start sm:flex-col sm:items-start gap-2">
             <div className="flex items-start gap-2">
                <Info className="h-4 w-4 mt-0.5 text-primary flex-shrink-0"/>
                <p>
                    Pro (Beta) may use a secure cloud processor; your files remain private and are auto-deleted after processing. Details will be shown before any job runs.
                </p>
            </div>
            <Link href="/pro/" className="text-primary hover:underline font-medium" onClick={onClose}>Learn more about our roadmap</Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
