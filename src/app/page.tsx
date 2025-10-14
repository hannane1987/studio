
import { ConversionForm } from '@/components/conversion-form';
import { UserNav } from '@/components/user-nav';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-3xl mx-auto">
        <header className="flex justify-between items-center text-center mb-8 md:mb-12">
          <div className="w-16"></div>
          <h1 className="font-headline text-4xl md:text-5xl font-light text-foreground tracking-tight">
            Smart Image Converter
          </h1>
          <div className="w-16 flex justify-end">
            <UserNav />
          </div>
        </header>
        <div className="text-center mb-8">
            <h2 className="text-xl md:text-2xl font-medium text-foreground">
              Convert any image, any format—instantly and privately.
            </h2>
          </div>
        <div className="bg-card p-6 sm:p-8 md:p-10 rounded-xl shadow-lg border">
          <ConversionForm />
        </div>
        <footer className="text-center mt-8">
          <p className="text-xs text-muted-foreground">
            Your files are processed locally and are never uploaded to a server.
          </p>
        </footer>
      </div>
    </main>
  );
}
