import { getPostData, getAllPostIds } from '@/lib/posts';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export async function generateStaticParams() {
  const paths = getAllPostIds();
  return paths.map(path => ({ slug: path.params.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  try {
    const postData = await getPostData(params.slug);
    return {
      title: `${postData.title} | RenameIT Blog`,
      description: postData.excerpt,
    };
  } catch (error) {
    return {
      title: 'Post Not Found | RenameIT Blog',
      description: 'The post you are looking for does not exist.',
    };
  }
}

export default async function Post({ params }: { params: { slug: string } }) {
  try {
    const postData = await getPostData(params.slug);

    return (
      <article className="container relative py-12 md:py-20">
        <header className="mx-auto max-w-3xl text-center">
            <div className="mb-6">
                <Button asChild variant="outline" size="sm">
                    <Link href="/blog">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Blog
                    </Link>
                </Button>
            </div>
          <h1 className="text-3xl font-bold leading-tight tracking-tighter md:text-5xl lg:leading-[1.1] font-headline mb-4">
            {postData.title}
          </h1>
          <p className="text-muted-foreground">
            {format(new Date(postData.date), 'MMMM d, yyyy')}
          </p>
        </header>

        <div
          className="mx-auto mt-12 max-w-3xl prose dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: postData.contentHtml || '' }}
        />
      </article>
    );
  } catch (error) {
    notFound();
  }
}
