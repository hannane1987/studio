
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ArrowRightLeft, Sparkles } from 'lucide-react';
import { UserNav } from './user-nav';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Badge } from './ui/badge';
import { useState } from 'react';
import { ProBetaModal } from './pro-beta-modal';
import { ADMIN_UIDS } from '@/lib/admins';
import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
} from './ui/sidebar';

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useUser();
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const firestore = useFirestore();
  
  const isAdmin = user && ADMIN_UIDS.includes(user.uid);

  const handleProClick = () => {
    if (firestore) {
      addDocumentNonBlocking(collection(firestore, 'analyticsEvents'), {
        feature: 'pro-nav-click',
        userId: user?.uid || null,
        timestamp: new Date(),
        route: window.location.pathname,
      });
    }
    setIsProModalOpen(true);
  }

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/blog/', label: 'Blog' },
    { href: '/prompts/', label: 'AI Prompts' },
    { href: '/about/', label: 'About' },
  ];

  if (isAdmin) {
    navItems.push({ href: '/admin/', label: 'Admin' });
  }

  const MobileNav = () => (
    <SidebarProvider>
        <SidebarTrigger className="sm:hidden" />
        <Sidebar>
            <SidebarHeader>
                 <Link href="/" className="flex items-center space-x-2">
                    <ArrowRightLeft className="h-6 w-6 text-primary" />
                    <span className="font-bold text-lg">RenameIT</span>
                </Link>
            </SidebarHeader>
            <SidebarMenu>
                {navItems.map(item => (
                    <SidebarMenuItem key={item.label}>
                         <Link href={item.href} className='w-full'>
                            <SidebarMenuButton 
                                isActive={pathname.startsWith(item.href) && item.href !== '/' || pathname === item.href}
                                className={cn(
                                    item.href === '/admin/' && 'text-primary hover:text-primary/80 font-bold'
                                )}
                            >
                                {item.label}
                            </SidebarMenuButton>
                        </Link>
                    </SidebarMenuItem>
                ))}
                 <SidebarMenuItem>
                    <SidebarMenuButton onClick={handleProClick} className="justify-start">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <span>Pro</span>
                         <Badge variant="secondary" className="ml-2 text-xs px-1.5 py-0.5 h-auto animate-pulse">
                            Beta
                        </Badge>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </Sidebar>
    </SidebarProvider>
  )

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 max-w-screen-2xl items-center">
            <div className="sm:hidden mr-4">
                <MobileNav />
            </div>
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <ArrowRightLeft className="h-6 w-6 text-primary" />
            <span className="font-bold sm:inline-block text-lg">
              RenameIT
            </span>
          </Link>
          <nav className="hidden sm:flex items-center space-x-6 text-sm font-medium">
            {navItems.map(item => (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  'transition-colors hover:text-foreground/80',
                  (pathname.startsWith(item.href) && item.href !== '/') || pathname === item.href ? 'text-foreground' : 'text-foreground/60',
                   item.href === '/admin/' && 'text-primary hover:text-primary/80 font-bold'
                )}
              >
                {item.label}
              </Link>
            ))}
             <div
              className="flex items-center gap-2 cursor-pointer transition-colors hover:text-foreground/80 text-foreground/60"
              onClick={handleProClick}
            >
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Pro</span>
              <Badge variant="secondary" className="text-xs px-1.5 py-0.5 h-auto animate-pulse">
                Beta
              </Badge>
            </div>
          </nav>
          <div className="flex flex-1 items-center justify-end space-x-2">
            <UserNav />
          </div>
        </div>
      </header>      
      <ProBetaModal isOpen={isProModalOpen} onClose={() => setIsProModalOpen(false)} />
    </>
  );
}
