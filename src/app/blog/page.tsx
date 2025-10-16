import Link from 'next/link';
import { getSortedPostsData, type PostData } from '@/lib/posts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import { format } from 'date-fns';

function PostCard({ post }: { post: PostData }) {
    return (
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle className="text-xl md:text-2xl">{post.title}</CardTitle>
                <CardDescription>
                    {format(new Date(post.date), 'MMMM d, yyyy')}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                <p className="text-muted-foreground">{post.excerpt}</p>
            </CardContent>
            <CardFooter>
                <Button asChild variant="secondary">
                    <Link href={`/blog/${post.id}`}>
                        Read More <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    )
}

export default function BlogPage() {
    const allPostsData = getSortedPostsData();

    return (
        <div className="container relative py-12 md:py-20">
            <section className="mx-auto flex max-w-[980px] flex-col items-center gap-2 text-center">
                <h1 className="text-center text-3xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1] font-headline">
                    The RenameIT Blog
                </h1>
                <p className="max-w-[750px] text-center text-lg text-muted-foreground sm:text-xl">
                    News, updates, and deep dives into image formats and privacy.
                </p>
            </section>
            
            <section className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-2">
                {allPostsData.map((post) => (
                    <PostCard key={post.id} post={post} />
                ))}
            </section>
        </div>
    );
}
