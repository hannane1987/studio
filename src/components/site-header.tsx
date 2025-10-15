
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Image as ImageIcon } from 'lucide-react';

export function SiteHeader() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/learn', label: 'Learn' },
    { href: '/prompts', label: 'Prompts' },
    { href: '/about', label: 'About' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center">
        <nav className="flex items-center space-x-6 text-sm font-medium">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <ImageIcon className="h-6 w-6" />
            <span className="font-bold sm:inline-block text-lg">
              RenameIT
            </span>
          </Link>
          {navItems.map(item => (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'hidden sm:block transition-colors hover:text-foreground/80',
                pathname === item.href ? 'text-foreground' : 'text-foreground/60'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <Link
              href="/history" // Assuming sign-in is handled on history page if not logged in
              className={cn(
                'hidden sm:block transition-colors hover:text-foreground/80 text-sm font-medium',
                'text-foreground/60'
              )}
            >
              Sign In
          </Link>
          <Button asChild>
            <Link href="/">
              <span className="mr-2">➡️</span> Convert Now
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
