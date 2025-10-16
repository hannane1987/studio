
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Image as ImageIcon } from 'lucide-react';
import { UserNav } from './user-nav';
import { useUser } from '@/firebase';

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useUser();

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/blog', label: 'Blog' },
    { href: '/prompts', label: 'AI Prompts' },
    { href: '/about', label: 'About' },
  ];

  if (user) {
    navItems.push({ href: '/history', label: 'History' });
  }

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
          <UserNav />
        </div>
      </div>
    </header>
  );
}
