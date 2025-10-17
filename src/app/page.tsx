
'use client';

import { useState } from 'react';
import { ConversionForm } from '@/components/conversion-form';
import { Lock, Sparkles, Mail } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { ProBetaModal } from '@/components/pro-beta-modal';
import { cn } from "@/lib/utils";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';

const supportedFormats = ["JPEG", "PNG", "GIF", "AVIF", "WebP", "HEIC", "PDF", "PSD", "DXF"];
const proFormats = ["PSD Pro", "DWG/DXF Pro"];

const faqItems = [
    {
        question: "What's 'Pro (Beta)'?",
        answer: "Pro (Beta) is a preview of our upcoming powerful, server-side conversion engine for professionals. It’s designed for large files and complex formats that can't be handled in the browser. Pricing will always be shown upfront with a guaranteed quote before you commit to a job."
    },
    {
        question: "Do you support large PSDs or CMYK/16-bit?",
        answer: "Today’s free tools run client-side and work best with RGB, 8-bit PSDs under ~100 MB. Pro (Beta) will add server-side rendering for large, layer-heavy, CMYK/16-bit files—privacy-respecting and time-boxed."
    },
    {
        question: "Can you handle complex DWG/DXF?",
        answer: "2D DXF works in-browser. Pro (Beta) will add high-fidelity DWG/DXF via secure cloud processing for intricate drawings and 3D entities."
    },
    {
        question: "Is my image ever uploaded to a server or stored?",
        answer: "No—your images are converted instantly and privately, directly in your browser. Files never leave your device."
    },
    {
        question: "Which image formats can I convert?",
        answer: "You can convert between JPEG, PNG, GIF, AVIF, WebP, and HEIC. You can also convert PDF pages to images and import basic PSD and DXF files. More formats are coming soon!"
    },
    {
        question: "Does converting an image reduce quality?",
        answer: "You’re always in control: for lossy formats (like JPEG), you can adjust quality before converting. Lossless formats (like PNG) keep original quality."
    },
    {
        question: "Are there any limits or costs?",
        answer: "This tool is free for personal use, and you can convert as many images as you want. There are no hidden charges or watermarks."
    },
    {
        question: "I need to resize or compress my image. Is it possible?",
        answer: "Yes! Just type your requirements (like “resize to 500px wide” or “compress to 80%”) in the instructions box for a specific image and the tool will handle it for you."
    }
];

function NotifyMeForm() {
    const [email, setEmail] = useState('');
    const { toast } = useToast();
    const { user } = useUser();
    const firestore = useFirestore();

    const handleSubscribe = () => {
        if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            const eventData = {
                feature: 'pro-page-notify-me-submit',
                details: { email },
                userId: user?.uid,
                timestamp: new Date(),
                route: window.location.pathname,
            };
            const collectionRef = collection(firestore, `analyticsEvents`);
            addDocumentNonBlocking(collectionRef, eventData);
            
            toast({
                title: "You're on the list!",
                description: "We'll notify you when Pro (Beta) features are available.",
            });
            setEmail('');
        } else {
            toast({
                variant: "destructive",
                title: "Invalid Email",
                description: "Please enter a valid email address.",
            });
        }
    };
    return (
        <div className="flex w-full max-w-sm items-center space-x-2">
            <Input 
                type="email" 
                placeholder="you@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <Button onClick={handleSubscribe}>
                <Mail className="mr-2 h-4 w-4" /> Notify Me
            </Button>
        </div>
    );
}

function FormatIcon({ format, isPro, onProClick }: { format: string, isPro?: boolean, onProClick?: () => void }) {
  const isBeta = ['PSD', 'DXF'].includes(format);
  const displayName = format.replace(' Pro', '');
  const firestore = useFirestore();
  const { user } = useUser();

  const logEvent = (feature: string, details: any) => {
    if (!firestore) return;
    addDocumentNonBlocking(collection(firestore, 'analyticsEvents'), {
      feature,
      details,
      userId: user?.uid,
      timestamp: new Date(),
      route: window.location.pathname,
    });
  };

  const handleClick = () => {
    if (isPro && onProClick) {
      logEvent('pro-chip-click', { format });
      onProClick();
    }
  }

  return (
    <div 
      className="group relative flex flex-col items-center justify-center gap-1 animate-float"
      onClick={handleClick}
      onMouseEnter={() => isPro && logEvent('pro-chip-impression', { format })}
    >
      <div className={cn(
        "relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-gray-200 bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:shadow-md",
        isPro ? "cursor-pointer border-primary/30 group-hover:border-primary" : "group-hover:border-primary/50"
      )}>
        <span className={cn(
          "text-lg font-bold",
          isPro ? "text-primary/80" : "text-gray-600"
        )}>{displayName}</span>
        {(isBeta || isPro) && (
          <Badge 
            variant={isPro ? "default" : "secondary"} 
            className={cn(
              "absolute -top-2 -right-2 text-xs px-1.5 py-0.5 h-auto",
              isPro && "bg-gradient-to-r from-purple-500 to-primary"
            )}
          >
            {isPro ? 'Pro' : 'Beta'}
          </Badge>
        )}
      </div>
    </div>
  )
}

export default function Home() {
  const [isProModalOpen, setIsProModalOpen] = useState(false);

  return (
    <div className="container relative overflow-hidden">
      <section className="relative mx-auto flex max-w-4xl flex-col items-center gap-4 py-12 md:py-20 text-center drop-shadow-lg">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 -mx-32 grid-cols-2_ [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,white_10%,transparent_110%)]"
        >
          <div className="blur-3xl [grid-area:1/1] bg-gradient-to-br from-primary/20 to-blue-500/10 rounded-full"></div>
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-foreground font-headline">
          RenameIT
        </h1>
        <p className="max-w-3xl text-lg md:text-xl text-muted-foreground leading-tight font-sans">
          <Lock className="inline-block h-7 w-7 text-green-500 mr-2 animate-pulse-subtle" />
          <span className="font-bold text-foreground text-xl md:text-2xl">100% Private.</span> Your go-to for instant image and PDF conversions. Drag & drop files to start, or explore AI power and web optimization below!
        </p>
      </section>

      <section className="flex justify-center mb-6">
        <div className="flex flex-wrap justify-center items-start gap-x-6 gap-y-4">
          {supportedFormats.map(format => <FormatIcon key={format} format={format} />)}
          <div className="w-full my-2 flex justify-center items-center gap-4">
            <div className="flex-grow border-t border-dashed"></div>
            <span className="text-xs text-muted-foreground font-medium flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary/70" /> COMING SOON
            </span>
            <div className="flex-grow border-t border-dashed"></div>
          </div>
          {proFormats.map(format => <FormatIcon key={format} format={format} isPro onProClick={() => setIsProModalOpen(true)} />)}
        </div>
      </section>
      
      <section className="mx-auto mt-12 mb-12 max-w-xl text-center">
        <h3 className="text-lg font-semibold font-headline mb-2">Get Notified About Pro Features</h3>
        <p className="text-sm text-muted-foreground mb-4">
            Join the waitlist for early access to our powerful server-side converter for large PSDs and complex DWG files.
        </p>
        <div className="flex justify-center">
             <NotifyMeForm />
        </div>
      </section>

      <section className="flex justify-center">
        <div className="w-full max-w-3xl bg-card p-6 sm:p-8 md:p-10 rounded-xl shadow-lg border">
          <ConversionForm />
        </div>
      </section>
      
      <section className="text-center mt-8 space-y-2">
        <p className="text-sm text-muted-foreground">
          Files never leave your device. 100% browser privacy.
        </p>
        <p className="text-xs text-muted-foreground">
          PSD support is experimental. Large files (>100MB), CMYK, or 16-bit images may not work.
        </p>
        <p className="text-xs text-muted-foreground">
          DXF support is for 2D entities only. 3D objects and advanced entities may not render correctly.
        </p>
      </section>

      <section className="mx-auto max-w-3xl py-12 md:py-20">
        <h2 className="text-center text-3xl font-bold mb-8 font-headline">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="w-full">
          {faqItems.map((item, index) => (
            <AccordionItem value={`item-${index + 1}`} key={index}>
              <AccordionTrigger className="text-left">{item.question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
      <ProBetaModal isOpen={isProModalOpen} onClose={() => setIsProModalOpen(false)} />
    </div>
  );
}
