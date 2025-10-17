
'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFeedback } from '@/hooks/use-feedback';
import { saveBugReportAction } from '@/lib/actions';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, Send, Copy, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const feedbackSchema = z.object({
  category: z.string().min(1, 'Please select a category.'),
  title: z.string().optional(),
  description: z.string().optional(),
  email: z.string().email('Please enter a valid email.').optional().or(z.literal('')),
  useCase: z.string().optional(),
}).refine(data => {
    if (['Bug', 'UX Issue', 'Performance'].includes(data.category)) {
        return !!data.title && data.title.length >= 3 && !!data.description && data.description.length >= 10;
    }
    if (data.category === 'Feature Suggestion') {
        return !!data.description && data.description.length >= 10;
    }
    if (data.category === 'Pro Beta') {
        return !!data.description && data.description.length >= 10;
    }
    return true;
}, {
    message: "Please fill out the required fields for the selected category.",
    path: ['description'], // Attach error to a common field for simplicity
});


type FeedbackFormValues = z.infer<typeof feedbackSchema>;

function getDeviceInfo() {
    if (typeof window === 'undefined') return {};
    return {
        browser: navigator.userAgent,
        os: navigator.platform,
        locale: navigator.language,
    };
}

export function FeedbackModal() {
  const { isOpen, closeFeedbackModal, category: initialCategory } = useFeedback();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicketId, setSubmittedTicketId] = useState<string | null>(null);
  const pathname = usePathname();
  const { toast } = useToast();

  const { control, register, handleSubmit, reset, watch, formState: { errors } } = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      category: 'Bug',
      title: '',
      description: '',
      email: '',
      useCase: '',
    },
  });
  
  const watchedCategory = watch('category', initialCategory || 'Bug');

  useEffect(() => {
    if (isOpen) {
        const defaultCategory = initialCategory || 'Bug';
        reset({ category: defaultCategory, title: '', description: '', email: '', useCase: '' });
    }
  }, [isOpen, initialCategory, reset]);


  const onSubmit = async (data: FeedbackFormValues) => {
    setIsSubmitting(true);
    try {
        const deviceInfo = getDeviceInfo();
        const appVersion = process.env.NEXT_PUBLIC_APP_VERSION || '0.1.0';

        const result = await saveBugReportAction({
            ...data,
            route: pathname,
            deviceInfo,
            appVersion
        });
        
        if (result.success && result.id) {
            setSubmittedTicketId(result.id);
        } else {
            toast({
                variant: 'destructive',
                title: 'Submission Failed',
                description: result.error || 'Could not submit your feedback. Please try again.',
            });
        }
    } catch (error) {
        toast({
            variant: 'destructive',
            title: 'An Error Occurred',
            description: 'Something went wrong. Please try again later.',
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    closeFeedbackModal();
    // Reset form after a delay to allow the dialog to close smoothly
    setTimeout(() => {
        reset({ category: 'Bug', title: '', description: '', email: '', useCase: '' });
        setSubmittedTicketId(null);
    }, 300);
  };
  
  const handleCopyId = () => {
    if (!submittedTicketId) return;
    navigator.clipboard.writeText(submittedTicketId);
    toast({
        title: 'Ticket ID Copied!',
        description: 'Your ticket ID has been copied to your clipboard.',
    });
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{submittedTicketId ? 'Feedback Submitted' : 'Report a Bug or Suggest a Format'}</DialogTitle>
          {!submittedTicketId && (
            <DialogDescription>
              Your feedback helps us improve. Please provide as much detail as possible.
            </DialogDescription>
          )}
        </DialogHeader>
        {submittedTicketId ? (
            <div className="py-8 text-center space-y-4">
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto animate-pulse" />
                <h3 className="text-lg font-medium">Thank you for your feedback!</h3>
                <p className="text-muted-foreground text-sm">Your ticket has been submitted. You can track it using the ID below.</p>
                <div className="p-3 bg-muted rounded-md flex items-center justify-between">
                    <code className="text-sm font-semibold">{submittedTicketId}</code>
                    <Button variant="ghost" size="icon" onClick={handleCopyId}>
                        <Copy className="h-4 w-4" />
                    </Button>
                </div>
                <Button onClick={handleClose} className="mt-4">Close</Button>
            </div>
        ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Controller
                        name="category"
                        control={control}
                        render={({ field }) => (
                            <Select onValueChange={field.onChange} value={field.value} defaultValue={initialCategory || "Bug"}>
                                <SelectTrigger id="category">
                                    <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Bug">Bug Report</SelectItem>
                                    <SelectItem value="Feature Suggestion">Format/Feature Request</SelectItem>
                                    <SelectItem value="UX Issue">UX Feedback</SelectItem>
                                    <SelectItem value="Performance">Performance Issue</SelectItem>
                                    <SelectItem value="Pro Beta">Pro Beta Feedback</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                    />
                    {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
                </div>
                
                {['Bug', 'UX Issue', 'Performance'].includes(watchedCategory) && (
                     <>
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input id="title" {...register('title')} placeholder="A short summary of the issue" />
                            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Steps to Reproduce</Label>
                            <Textarea id="description" {...register('description')} placeholder="Please describe the issue in detail..." />
                            {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
                        </div>
                    </>
                )}

                {watchedCategory === 'Feature Suggestion' && (
                    <>
                        <div className="space-y-2">
                            <Label htmlFor="description">Desired Format(s) or Feature</Label>
                            <Textarea id="description" {...register('description')} placeholder="e.g., Support for .TIFF files, or 'a tool to add watermarks'" />
                            {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="useCase">Use Case</Label>
                            <Textarea id="useCase" {...register('useCase')} placeholder="How would this feature help you? (e.g., 'I need to convert TIFFs from my scanner.')" />
                        </div>
                    </>
                )}
                 
                 {watchedCategory === 'Pro Beta' && (
                    <div className="space-y-2">
                        <Label htmlFor="description">Feedback on Pro (Beta)</Label>
                        <Textarea id="description" {...register('description')} placeholder="Any thoughts on the upcoming Pro features, pricing, or formats you'd like to see?" />
                        {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
                    </div>
                 )}
                
                 <div className="space-y-2">
                    <Label htmlFor="email">Your Email (Optional)</Label>
                    <Input id="email" type="email" {...register('email')} placeholder="For if we need to follow up" />
                     {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                </div>
                
                <p className="text-xs text-muted-foreground pt-2">No files are uploaded; only your message and environment info are sent.</p>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={handleClose}>Cancel</Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                        Submit
                    </Button>
                </DialogFooter>
            </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
