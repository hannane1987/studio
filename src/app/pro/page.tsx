
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { addDocumentNonBlocking, useFirestore, useUser } from '@/firebase';
import { CheckCircle, Clock, Mail, Sparkles } from 'lucide-react';
import { collection } from 'firebase/firestore';

const roadmapItems = [
  {
    feature: "Large, CMYK, & 16-bit PSD Support",
    status: "Planned",
    description: "Server-side processing for professional-grade Photoshop files that are too large or complex for the browser."
  },
  {
    feature: "Complex DWG & 3D DXF Conversion",
    status: "Planned",
    description: "High-fidelity conversion for intricate CAD files, including 3D entities and advanced drawing features."
  },
  {
    feature: "High-Fidelity PDF Rendering",
    status: "Evaluating",
    description: "Pixel-perfect PDF to image conversion that preserves complex vector graphics and embedded fonts."
  }
];

function StatusBadge({ status }: { status: string }) {
  const baseClasses = "flex items-center gap-2 text-sm font-semibold py-1 px-3 rounded-full";
  if (status === "Planned") {
    return (
      <div className={`${baseClasses} bg-blue-100 text-blue-800`}>
        <Clock className="h-4 w-4" />
        <span>{status}</span>
      </div>
    );
  }
  return (
    <div className={`${baseClasses} bg-yellow-100 text-yellow-800`}>
      <Sparkles className="h-4 w-4" />
      <span>{status}</span>
    </div>
  );
}

export default function ProPage() {
    const [email, setEmail] = useState('');
    const { toast } = useToast();
    const firestore = useFirestore();
    const { user } = useUser();

    const handleSubscribe = () => {
        if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            if (firestore) {
              addDocumentNonBlocking(collection(firestore, 'analyticsEvents'), {
                feature: 'pro-page-notify-me-submit',
                details: { email },
                userId: user?.uid,
                timestamp: new Date(),
                route: window.location.pathname,
              });
            }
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
    <div className="container relative py-12 md:py-20">
        <section className="mx-auto flex max-w-[980px] flex-col items-center gap-2 text-center">
            <h1 className="text-3xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1] font-headline">
                Pro (Beta) Roadmap
            </h1>
            <p className="max-w-[750px] text-lg text-muted-foreground sm:text-xl">
                A look at the powerful, server-side features we're building for professionals.
            </p>
        </section>
        
        <section className="mx-auto mt-12 max-w-3xl space-y-8">
            {roadmapItems.map((item) => (
                <div key={item.feature} className="p-6 border rounded-lg bg-card">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                         <h2 className="text-xl font-semibold font-headline">{item.feature}</h2>
                         <StatusBadge status={item.status} />
                    </div>
                    <p className="mt-2 text-muted-foreground">{item.description}</p>
                </div>
            ))}
        </section>

         <section className="mx-auto max-w-3xl mt-16 text-center">
            <div className="p-8 bg-muted/50 rounded-lg border">
                 <h2 className="text-2xl font-bold font-headline mb-4">Get Notified on Launch</h2>
                 <p className="text-muted-foreground mb-6">
                    Join the waitlist to get early access to Pro features, special launch pricing, and to help shape our roadmap.
                 </p>
                 <div className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
                    <Input
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <Button onClick={handleSubscribe} className="w-full sm:w-auto">
                        <Mail className="mr-2 h-4 w-4" /> Notify Me
                    </Button>
                </div>
            </div>
        </section>

        <section className="mx-auto max-w-3xl mt-16 prose dark:prose-invert">
            <h2 className="text-2xl font-bold font-headline mb-4 text-center">Frequently Asked Questions</h2>
            <h3>What is Pro (Beta)?</h3>
            <p>Pro (Beta) is our upcoming suite of powerful, server-side conversion tools designed for professional use cases that are too demanding for a browser. This includes handling very large files, complex formats like CMYK PSDs, and intricate 3D CAD models. It's built with the same focus on privacy and simplicity, but with the power of the cloud.</p>

            <h3>How will pricing work?</h3>
            <p>We believe in transparent, predictable pricing. For every Pro conversion, you will be shown a guaranteed, one-time quote before you commit. There will be no subscriptions or hidden fees—just pay for what you use.</p>

            <h3>What about privacy with server-side processing?</h3>
            <p>Privacy remains our top priority. Files processed by the Pro engine are uploaded to a secure, time-boxed environment. Your files are automatically and permanently deleted from our servers immediately after your conversion is complete. They are never stored, analyzed, or shared.</p>
        </section>
    </div>
  );
}
