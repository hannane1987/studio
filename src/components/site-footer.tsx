
'use client';

import Link from 'next/link';
import { useFeedback } from '@/hooks/use-feedback';

export function SiteFooter() {
  const { openFeedbackModal } = useFeedback();

  return (
    <footer className="py-6 md:px-8 md:py-0 relative z-10">
      <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
        <p className="text-balance text-center text-sm leading-loose text-muted-foreground md:text-left">
          Built by Medoy Labs 🧠 — Privacy First
        </p>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/privacy" className="hover:underline">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:underline">
            Terms of Service
          </Link>
           <button onClick={() => openFeedbackModal('Bug Report')} className="hover:underline">Report or Suggest</button>
          <a href="https://buymeacoffee.com/midoy" target="_blank" rel="noopener noreferrer" className="hover:underline">
            Buy me a coffee ☕
          </a>
        </div>
      </div>
    </footer>
  );
}
