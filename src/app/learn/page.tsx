export default function LearnPage() {
    return (
        <div className="container relative">
            <section className="mx-auto flex max-w-[980px] flex-col items-center gap-2 py-8 md:py-12 md:pb-8 lg:py-24 lg:pb-20">
                <h1 className="text-center text-3xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1] font-headline">
                    Learn Center
                </h1>
                <p className="max-w-[750px] text-center text-lg text-muted-foreground sm:text-xl">
                    Everything you need to know about image formats and conversion.
                </p>
            </section>
            <section className="mx-auto max-w-[800px] prose dark:prose-invert">
                <h2 className="text-2xl font-bold mb-2">Understanding Image Formats</h2>
                <p>
                    Choosing the right image format is crucial for web performance and quality. Here's a quick guide:
                </p>
                <ul>
                    <li><strong>JPEG:</strong> Best for photographs. Offers good compression but is "lossy," meaning some quality is lost.</li>
                    <li><strong>PNG:</strong> Best for graphics with transparency. It's "lossless," so it retains all quality but results in larger files.</li>
                    <li><strong>WebP:</strong> A modern format from Google that offers both lossy and lossless compression, often with better results than JPEG and PNG.</li>
                    <li><strong>AVIF:</strong> The newest format, offering the best compression and quality, but with less browser support than WebP.</li>
                    <li><strong>GIF:</strong> Used for simple animations. Limited to 256 colors.</li>
                </ul>
            </section>
        </div>
    );
}
