import { ConversionForm } from '@/components/conversion-form';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free Online PDF to Image Converter | Convert PDF Pages to JPG, PNG, WebP | renameit.tools',
  description: 'Convert PDF documents to high-quality images like JPG, PNG, GIF, and WebP instantly with our free online PDF converter. Secure & private.',
};

export default function PdfConverterPage() {
  return (
    <div className="container relative py-12 md:py-20">
      <section className="mx-auto flex max-w-[980px] flex-col items-center gap-4 text-center">
        <h1 className="text-4xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1] font-headline">
          Free Online PDF to Image Converter
        </h1>
        <p className="max-w-[750px] text-lg text-muted-foreground sm:text-xl">
          Instantly convert pages from your PDF documents into high-quality JPG, PNG, or WebP images. Your files are processed securely in your browser.
        </p>
      </section>

      <section className="mt-12 flex justify-center">
        <div className="w-full max-w-3xl bg-card p-6 sm:p-8 md:p-10 rounded-xl shadow-lg border">
          <ConversionForm />
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-3xl prose dark:prose-invert">
        <h2 className="text-2xl font-bold font-headline">Secure and Private PDF Conversion</h2>
        <p>Unlike other online tools, RenameIT processes your PDF files directly on your device. This means your documents are never uploaded to a server, ensuring your data remains 100% private and secure. It's the fastest and safest way to turn PDF pages into images.</p>
        <ul>
          <li><strong>Extract Pages as Images:</strong> Each page of your PDF will be converted into a separate image file.</li>
          <li><strong>Multiple Output Formats:</strong> Choose from popular image formats like JPG (for small file sizes), PNG (for high quality), or modern formats like WebP.</li>
          <li><strong>High Resolution:</strong> Our converter renders your PDF pages at a high resolution to ensure crisp and clear images.</li>
          <li><strong>No Uploads Required:</strong> Your privacy is guaranteed. All processing happens locally in your browser.</li>
        </ul>
        <h3 className="text-xl font-bold font-headline">How to Convert a PDF to Images</h3>
        <p>The process is simple:</p>
        <ol>
          <li>Drag and drop your PDF file into the box above.</li>
          <li>Select your desired output format (e.g., JPG, PNG, WebP).</li>
          <li>Adjust the quality slider to balance file size and quality.</li>
          <li>Click 'Convert Now'. The tool will process each page and prepare them for download.</li>
        </ol>
      </section>
    </div>
  );
}
