
'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ADMIN_UIDS } from '@/lib/admins';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // If auth is done loading and there's no user, or the user is not an admin, redirect.
    if (!isUserLoading && (!user || !ADMIN_UIDS.includes(user.uid))) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  // Show a loading state while we verify the user
  if (isUserLoading || !user || !ADMIN_UIDS.includes(user.uid)) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // If the user is an admin, show the admin content
  return (
    <div className="container relative py-12 md:py-20">
      <section className="mx-auto flex max-w-[980px] flex-col items-center gap-2 text-center">
        <h1 className="text-3xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1] font-headline">
          Admin Dashboard
        </h1>
        <p className="max-w-[750px] text-lg text-muted-foreground sm:text-xl">
          Welcome, Admin. Here you can manage application feedback.
        </p>
      </section>

      <section className="mx-auto mt-12 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>Feedback Submissions</CardTitle>
            <CardDescription>
              This is where user feedback will be displayed. Functionality coming soon.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center text-muted-foreground py-12">
              Feedback management panel is under construction.
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
