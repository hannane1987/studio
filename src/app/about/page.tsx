export default function AboutPage() {
    return (
      <div className="container relative">
        <section className="mx-auto flex max-w-[980px] flex-col items-center gap-2 py-8 md:py-12 md:pb-8 lg:py-24 lg:pb-20">
            <h1 className="text-center text-3xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1] font-headline">
                About Us
            </h1>
            <p className="max-w-[750px] text-center text-lg text-muted-foreground sm:text-xl">
                We are passionate about building tools that are simple, powerful, and respect your privacy.
            </p>
        </section>
        <section className="mx-auto max-w-[800px] prose prose-lg dark:prose-invert">
            <p>
                Renameit was born from a simple idea: image conversion should be easy, fast, and private. 
                In a world where data privacy is more important than ever, we wanted to create a tool that performs all its magic directly in your browser.
            </p>
            <p>
                This means your files are never uploaded to a server. The conversion process happens entirely on your device, ensuring your images remain your own.
                Whether you're a photographer, a web developer, or just someone who needs to convert an image, we've got you covered.
            </p>
            <h3>Our Technology</h3>
            <p>
                We leverage the power of modern web technologies like Next.js, React, and WebAssembly to deliver a seamless experience. Our client-side first approach guarantees performance and privacy.
            </p>
        </section>
      </div>
    );
  }
  