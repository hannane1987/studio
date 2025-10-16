
import { ConversionForm } from '@/components/conversion-form';
import { Lock } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';

const supportedFormats = ["JPEG", "PNG", "GIF", "AVIF", "WebP", "HEIC", "PDF", "PSD", "DXF"];

const faqItems = [
  {
    question: "Is my image ever uploaded to a server or stored?",
    answer: "No—your images are converted instantly and privately, directly in your browser. Files never leave your device."
  },
  {
    question: "Which image formats can I convert?",
    answer: "You can convert between JPEG, PNG, GIF, AVIF, WebP, and HEIC. You can also convert PDF pages to images and import basic PSD and DXF files. More formats are coming soon!"
  },
  {
    question: "Do you support PSD and DXF files?",
    answer: <>Yes, support for both is in beta. For PSD, we recommend files under 100MB in RGB/8-bit format, as CMYK, 16-bit, and very large files may not work. For DXF, only 2D entities are supported. Like all other files, your PSDs and DXFs are processed locally on your device for privacy. You can download sample files to test: <a href="https://www.google.com/search?q=sample+psd+file" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Sample PSD</a> / <a href="https://www.google.com/search?q=sample+dxf+file" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Sample DXF</a>.</>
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

function FormatIcon({ format }: { format: string }) {
  const isBeta = ['PSD', 'DXF'].includes(format);
  return (
    <div className="group relative flex flex-col items-center justify-center gap-1 animate-float">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-gray-200 bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:shadow-md group-hover:border-primary/50">
        <span className="text-lg font-bold text-gray-600">{format}</span>
        {isBeta && (
          <Badge variant="default" className="absolute -top-2 -right-2 text-xs px-1.5 py-0.5 h-auto">
            Beta
          </Badge>
        )}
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
          RenameIT
        </h1>
        <p className="max-w-3xl text-lg md:text-xl text-muted-foreground leading-tight font-sans">
          <Lock className="inline-block h-7 w-7 text-green-500 mr-2 animate-pulse-subtle" />
          <span className="font-bold text-foreground text-xl md:text-2xl">100% Private.</span> Your go-to for instant image and PDF conversions. Drag & drop files to start, or explore AI power and web optimization below!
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
      
      <section className="text-center mt-8 space-y-2">
        <p className="text-sm text-muted-foreground">
          Files never leave your device. 100% browser privacy.
        </p>
        <p className="text-xs text-muted-foreground">
          PSD support is experimental. Large files (&gt;100MB), CMYK, or 16-bit images may not work.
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
    </div>
  );
}
