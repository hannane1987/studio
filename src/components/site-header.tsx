'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { UserNav } from '@/components/user-nav';
import { Image as ImageIcon } from 'lucide-react';

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <nav className="flex items-center space-x-6 text-sm font-medium">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <ImageIcon className="h-6 w-6" />
            <span className="font-bold sm:inline-block">
              Image Converter
            </span>
          </Link>
          <Link
            href="/"
            className={cn(
              'transition-colors hover:text-foreground/80',
              pathname === '/' ? 'text-foreground' : 'text-foreground/60'
            )}
          >
            Home
          </Link>
          <Link
            href="/about"
            className={cn(
              'transition-colors hover:text-foreground/80',
              pathname === '/about' ? 'text-foreground' : 'text-foreground/60'
            )}
          >
            About
          </Link>
          <Link
            href="/blog"
            className={cn(
              'transition-colors hover:text-foreground/80',
              pathname === '/blog' ? 'text-foreground' : 'text-foreground/60'
            )}
          >
            Blog
          </Link>
        </nav>
        <div className="flex flex-1 items-center justify-end">
            <UserNav />
        </div>
      </div>
    </header>
  );
}
