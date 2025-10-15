import { ConversionForm } from '@/components/conversion-form';

export default function Home() {
  return (
    <div className="container relative">
      <section className="mx-auto flex max-w-[980px] flex-col items-center gap-2 py-8 md:py-12 md:pb-8 lg:py-24 lg:pb-20">
        <h1 className="text-center text-3xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1] font-headline">
          Renameit
        </h1>
        <p className="max-w-[750px] text-center text-lg text-muted-foreground sm:text-xl">
          Convert any image, any format—instantly and privately.
        </p>
      </section>
      <section className="flex justify-center">
        <div className="w-full max-w-3xl bg-card p-6 sm:p-8 md:p-10 rounded-xl shadow-lg border">
          <ConversionForm />
        </div>
      </section>
      <section className="text-center mt-8">
        <p className="text-xs text-muted-foreground">
          Your files are processed locally and are never uploaded to a server.
        </p>
      </section>
    </div>
  );
}
