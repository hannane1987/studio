'use client';

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '../ui/button';
import { Download } from 'lucide-react';

type Feedback = {
  id: string;
  category: string;
  title?: string;
  description: string;
  email?: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Archived';
  createdAt: { toDate: () => Date };
};

function exportToCSV(data: Feedback[]) {
    const headers = ['ID', 'Category', 'Title', 'Description', 'Email', 'Status', 'Submitted At'];
    const rows = data.map(item => [
        item.id,
        item.category,
        `"${item.title?.replace(/"/g, '""') || ''}"`,
        `"${item.description.replace(/"/g, '""') || ''}"`,
        item.email || '',
        item.status,
        item.createdAt ? format(item.createdAt.toDate(), 'yyyy-MM-dd HH:mm:ss') : ''
    ].join(','));

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "feedback_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}


function StatusSelector({ feedbackId, currentStatus }: { feedbackId: string, currentStatus: Feedback['status'] }) {
    const firestore = useFirestore();

    const handleStatusChange = async (newStatus: string) => {
        if (!firestore) return;
        const feedbackRef = doc(firestore, 'feedback', feedbackId);
        try {
            await updateDoc(feedbackRef, { status: newStatus });
        } catch (error) {
            console.error("Failed to update status:", error);
        }
    };

    return (
        <Select onValueChange={handleStatusChange} defaultValue={currentStatus}>
            <SelectTrigger className="w-[150px] h-8 text-xs">
                <SelectValue placeholder="Change status" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="Open">Open</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Resolved">Resolved</SelectItem>
                <SelectItem value="Archived">Archived</SelectItem>
            </SelectContent>
        </Select>
    );
}

export function FeedbackDashboard() {
  const firestore = useFirestore();
  const [filter, setFilter] = useState('Open');

  const feedbackQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'feedback'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: allFeedback, isLoading } = useCollection<Feedback>(feedbackQuery);

  const filteredFeedback = allFeedback?.filter(item => filter === 'All' || item.status === filter);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Feedback Submissions</CardTitle>
        <CardDescription>
          Browse and manage all user-submitted feedback.
        </CardDescription>
        <div className="flex items-center gap-4 pt-2">
            <Select onValueChange={setFilter} defaultValue={filter}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="All">All Statuses</SelectItem>
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Resolved">Resolved</SelectItem>
                    <SelectItem value="Archived">Archived</SelectItem>
                </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={() => exportToCSV(filteredFeedback || [])}>
                <Download className="mr-2 h-4 w-4" />
                Export CSV
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center h-48">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : !filteredFeedback || filteredFeedback.length === 0 ? (
          <div className="text-center text-muted-foreground py-12">
            No feedback submissions found for the selected filter.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">Date</TableHead>
                <TableHead className="w-[150px]">Category</TableHead>
                <TableHead>Title & Description</TableHead>
                <TableHead className="w-[150px]">Email</TableHead>
                <TableHead className="w-[180px]">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFeedback.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    {item.createdAt ? format(item.createdAt.toDate(), 'MMM d, yyyy, h:mm a') : 'N/A'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{item.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{item.title || 'N/A'}</p>
                    <p className="text-muted-foreground text-xs">{item.description}</p>
                  </TableCell>
                  <TableCell>{item.email || 'N/A'}</TableCell>
                  <TableCell>
                    <StatusSelector feedbackId={item.id} currentStatus={item.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
