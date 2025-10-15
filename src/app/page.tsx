import { ConversionForm } from '@/components/conversion-form';
import { ShieldCheck } from 'lucide-react';

const supportedFormats = ["JPEG", "PNG", "GIF", "AVIF", "WebP", "HEIC"];

function FormatIcon({ format }: { format: string }) {
  return (
    <div className="group relative flex flex-col items-center justify-center gap-1 animate-float">
      <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-gray-200 bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:shadow-md group-hover:border-primary/50">
        <span className="text-lg font-bold text-gray-600">{format}</span>
      </div>
    </div>
  )
}

export default function Home() {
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
          Renameit
        </h1>
        <p className="max-w-2xl text-lg md:text-xl text-muted-foreground leading-tight font-sans">
          <ShieldCheck className="inline-block h-7 w-7 text-green-500 mr-2 animate-pulse-subtle" />
          <span className="font-bold text-foreground text-xl md:text-2xl">100% Private.</span> Convert any image, any format — instantly, right in your browser.
        </p>
      </section>

      <section className="flex justify-center mb-12">
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-4">
          {supportedFormats.map(format => <FormatIcon key={format} format={format} />)}
        </div>
      </section>

      <section className="flex justify-center">
        <div className="w-full max-w-3xl bg-card p-6 sm:p-8 md:p-10 rounded-xl shadow-lg border">
          <ConversionForm />
        </div>
      </section>
      
      <section className="text-center mt-8">
        <p className="text-sm text-muted-foreground">
          Files never leave your device. 100% browser privacy.
        </p>
      </section>
    </div>
  );
}
