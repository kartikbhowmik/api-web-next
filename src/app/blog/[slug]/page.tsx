import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import BlogDetailPageData from '@/components/blogs/BlogDetailPageData';
import { getBlogPost, getBlogSlugs } from '@/lib/blog-detail-data';

interface BlogDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getBlogSlugs();

  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogPost(slug);

  if (!blog) {
    return {
      title: 'Blog not found',
    };
  }

  return {
    title: blog.title,
    description: blog.excerpt,
  };
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const blog = await getBlogPost(slug);

  if (!blog) {
    notFound();
  }

  return <BlogDetailPageData blog={blog} />;
}
