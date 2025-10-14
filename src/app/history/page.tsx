
'use client';

import { useMemo } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { WithId } from '@/firebase/firestore/use-collection';
import { UserNav } from '@/components/user-nav';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowDown, ArrowUp, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

type ConversionEvent = {
  timestamp: { toDate: () => Date };
  inputFormat: string;
  outputFormat: string;
  quality: number;
  fileSizeInput: number;
  fileSizeOutput: number;
};

function formatBytes(bytes: number, decimals = 2) {
  if (!bytes || bytes <= 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function SizeChange({ before, after }: { before: number, after: number }) {
  if (!before || !after) return null;
  const change = after - before;
  const percentage = ((change / before) * 100).toFixed(1);
  const isIncrease = change > 0;

  return (
    <span className={`flex items-center text-xs ${isIncrease ? 'text-red-500' : 'text-green-500'}`}>
      {isIncrease ? <ArrowUp className="h-3 w-3 mr-1" /> : <ArrowDown className="h-3 w-3 mr-1" />}
      {formatBytes(Math.abs(change))} ({percentage}%)
    </span>
  );
}

function HistoryTable({ events }: { events: WithId<ConversionEvent>[] }) {
  if (events.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">You have no conversion history yet.</p>
        <Button asChild variant="link" className="mt-2">
            <Link href="/">Make a conversion</Link>
        </Button>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Formats</TableHead>
          <TableHead className="text-right">Quality</TableHead>
          <TableHead className="text-right">Size Change</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {events.map((event) => (
          <TableRow key={event.id}>
            <TableCell>
              {event.timestamp ? new Date(event.timestamp.toDate()).toLocaleString() : 'N/A'}
            </TableCell>
            <TableCell className="flex items-center gap-2">
               <Badge variant="outline">{event.inputFormat.split('/')[1]?.toUpperCase()}</Badge>
                &rarr;
               <Badge variant="default">{event.outputFormat.toUpperCase()}</Badge>
            </TableCell>
            <TableCell className="text-right">{event.quality}%</TableCell>
            <TableCell className="text-right">
              <div className="flex flex-col items-end">
                <span>{formatBytes(event.fileSizeOutput)}</span>
                <SizeChange before={event.fileSizeInput} after={event.fileSizeOutput} />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}


export default function HistoryPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const historyQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, `users/${user.uid}/conversionEvents`),
      orderBy('timestamp', 'desc')
    );
  }, [firestore, user]);

  const { data: events, isLoading } = useCollection<ConversionEvent>(historyQuery);

  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="flex justify-between items-center text-center mb-8 md:mb-12">
          <div className="w-16">
            <Button asChild variant="outline" size="sm">
                <Link href="/">Back</Link>
            </Button>
          </div>
          <h1 className="font-headline text-4xl md:text-5xl font-light text-foreground tracking-tight">
            History
          </h1>
          <div className="w-16 flex justify-end">
            <UserNav />
          </div>
        </header>
        
        <Card>
            <CardHeader>
                <CardTitle>Your Conversions</CardTitle>
                <CardDescription>A log of all your past image conversions.</CardDescription>
            </CardHeader>
            <CardContent>
                {(isUserLoading || isLoading) && !events ? (
                    <div className="flex justify-center items-center h-48">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : (
                    <HistoryTable events={events || []} />
                )}
            </CardContent>
        </Card>
      </div>
    </main>
  );
}
