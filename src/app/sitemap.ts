import { MetadataRoute } from 'next';
import { getSortedPostsData } from '@/lib/posts';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = 'https://www.renameit.tools';

  // Get all blog posts
  const posts = getSortedPostsData();
  const blogPostUrls = posts.map(post => ({
    url: `${siteUrl}/blog/${post.id}`,
    lastModified: new Date(post.date).toISOString(),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  // Define static pages
  const staticRoutes = [
    { url: siteUrl, lastModified: new Date().toISOString(), changeFrequency: 'weekly' as const, priority: 1.0 },
    { url: `${siteUrl}/prompts`, lastModified: new Date().toISOString(), changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${siteUrl}/learn`, lastModified: new Date().toISOString(), changeFrequency: 'monthly' as const, priority: 0.8 },
    { url: `${siteUrl}/blog`, lastModified: new Date().toISOString(), changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${siteUrl}/about`, lastModified: new Date().toISOString(), changeFrequency: 'yearly' as const, priority: 0.5 },
    { url: `${siteUrl}/pro`, lastModified: new Date().toISOString(), changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${siteUrl}/privacy`, lastModified: new Date().toISOString(), changeFrequency: 'yearly' as const, priority: 0.3 },
    { url: `${siteUrl}/terms`, lastModified: new Date().toISOString(), changeFrequency: 'yearly' as const, priority: 0.3 },
  ];

  return [
    ...staticRoutes,
    ...blogPostUrls
  ];
}
