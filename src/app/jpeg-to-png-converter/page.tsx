import { ConversionForm } from '@/components/conversion-form';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Convert JPG to PNG Online Free | High-Quality Image Conversion | renameit.tools',
  description: 'Easily convert JPG to PNG online for free. Maintain transparency and image quality with our fast and secure image converter.',
};

export default function JpegToPngConverterPage() {
  return (
    <div className="container relative py-12 md:py-20">
      <section className="mx-auto flex max-w-[980px] flex-col items-center gap-4 text-center">
        <h1 className="text-4xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1] font-headline">
          Free JPEG to PNG Converter
        </h1>
        <p className="max-w-[750px] text-lg text-muted-foreground sm:text-xl">
          Easily convert your JPEG images to high-quality PNG files. Perfect for when you need transparency or lossless quality. 100% private and secure.
        </p>
      </section>

      <section className="mt-12 flex justify-center">
        <div className="w-full max-w-3xl bg-card p-6 sm:p-8 md:p-10 rounded-xl shadow-lg border">
          <ConversionForm />
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-3xl prose dark:prose-invert">
        <h2 className="text-2xl font-bold font-headline">Why Convert from JPG to PNG?</h2>
        <p>While JPGs are great for photographs due to their small file size, PNGs offer distinct advantages that make them essential for many web and design tasks.</p>
        <ul>
          <li><strong>Transparency:</strong> The most common reason to convert to PNG is to gain a transparent background. This is crucial for logos, icons, and overlays that need to sit on top of other content without a solid-colored box around them.</li>
          <li><strong>Lossless Quality:</strong> PNG uses lossless compression, meaning no image quality is lost during the conversion process. This is ideal for graphics with sharp lines, text, or flat colors where JPG artifacts would be noticeable.</li>
          <li><strong>Editing Durability:</strong> If you plan to save an image multiple times during editing, PNG is the superior choice. Each time you save a JPG, it loses a bit more quality, whereas a PNG remains crisp.</li>
        </ul>
        <h3 className="text-xl font-bold font-headline">How It Works</h3>
        <p>Our tool makes converting JPG to PNG simple and secure:</p>
        <ol>
          <li>Drag and drop your JPG file(s) into the converter.</li>
          <li>The output format will default to PNG if that's what you need.</li>
          <li>Click 'Convert Now'. Your files are processed instantly in your browser—they are never uploaded to a server.</li>
          <li>Download your new, high-quality PNG files.</li>
        </ol>
      </section>
    </div>
  );
}
