import { headers } from 'next/headers';
import { z } from 'zod';

import { getEnv } from '@/lib/env';

export type BlogAuthor = {
  name: string;
  avatarInitials: string;
  role?: string;
  dp?: string;
};

export type BlogCategory = {
  name: string;
  slug: string;
};

export type BlogStat = {
  label: string;
  value: string;
};

export type BlogTable = {
  title?: string;
  headers?: string[];
  rows: string[][];
};

export type BlogContentBlock =
  | {
      type: 'paragraph';
      text: string;
      emphasis?: string[];
    }
  | {
      type: 'heading';
      id: string;
      level: 2 | 3 | 4;
      text: string;
    }
  | {
      type: 'list';
      items: string[];
    }
  | {
      type: 'table';
      table: BlogTable;
    }
  | {
      type: 'notice';
      title: string;
      items: { label: string; href: string; value: string }[];
    };

export type BlogComment = {
  id: string;
  author: string;
  avatarInitials: string;
  postedAt: string;
  body: string;
  likes: string;
  userDp?: string;
  replies?: BlogComment[];
  isAdmin?: boolean;
};

export type BlogNavigationItem = {
  title: string;
  href: string;
};

export type BlogSidebarAd = {
  link: string;
  img: string;
};

export type BlogYoutubeChannel = {
  logo: string;
  name: string;
  totalSubscribers: number;
  link: string;
};

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  author: BlogAuthor;
  category: BlogCategory;
  stats: BlogStat[];
  tags: string[];
  hero: {
    title: string;
    subtitle: string;
    videoUrl: string;
    thumbnail?: string;
  };
  content: BlogContentBlock[];
  contentHtml?: string;
  tableOfContents: { id: string; title: string; children?: { id: string; title: string }[] }[];
  tableOfContentsHtml?: string;
  comments: BlogComment[];
  commentsTotal: number;
  allowComments: boolean;
  showComments: boolean;
  sidebarAd?: BlogSidebarAd;
  youtubeChannel?: BlogYoutubeChannel;
  previous?: BlogNavigationItem;
  next?: BlogNavigationItem;
};

const tagSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
});

const apiBlogResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  data: z.object({
    content: z.object({
      title: z.string().min(1),
      author: z.object({
        dp: z.string().url().optional(),
        name: z.string().min(1),
      }),
      published_date: z.string().min(1),
      category: tagSchema,
      totalLikes: z.number().int().nonnegative().default(0),
      totalComments: z.number().int().nonnegative().default(0),
      thumbnail: z.string().url().optional(),
      video: z.string().min(1).optional(),
      body: z.string().default(''),
      tags: z.array(tagSchema).default([]),
      previous: z
        .object({
          title: z.string().min(1),
          slug: z.string().min(1),
        })
        .nullable()
        .optional(),
      next: z
        .object({
          title: z.string().min(1),
          slug: z.string().min(1),
        })
        .nullable()
        .optional(),
    }),
    sidebar: z
      .object({
        contentNavigator: z.string().default(''),
        ad: z
          .object({
            link: z.string().min(1),
            img: z.string().url(),
          })
          .optional(),
        youtubeChannel: z
          .object({
            logo: z.string().url(),
            name: z.string().min(1),
            totalSubscribers: z.number().int().nonnegative(),
            link: z.string().url(),
          })
          .optional(),
      })
      .optional(),
    comments: z
      .object({
        allowComments: z.boolean().default(false),
        showComments: z.boolean().default(false),
        totalComments: z.number().int().nonnegative().default(0),
        data: z
          .array(
            z.object({
              userDp: z.string().url().optional(),
              userName: z.string().min(1),
              commnt: z.string().optional(),
              comment: z.string().optional(),
              commentOn: z.string().min(1).optional(),
              totalLikes: z.number().int().nonnegative().default(0),
            })
          )
          .default([]),
      })
      .optional(),
  }),
});

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'SP';
}

function formatCompactNumber(value: number) {
  return new Intl.NumberFormat('en-IN', {
    notation: value >= 1000 ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(value);
}

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeHtml(html: string) {
  return html.trim().replace(/^<+(?=[a-z][\w:-]*(\s|>|$))/i, '<');
}

function formatCommentDate(value?: string) {
  if (!value) {
    return '';
  }

  const timestamp = Number(value);
  if (!Number.isNaN(timestamp)) {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(timestamp));
  }

  return value;
}

function getYoutubeEmbedUrl(video?: string) {
  if (!video) {
    return '';
  }

  if (video.startsWith('http')) {
    return video;
  }

  return `https://www.youtube.com/embed/${encodeURIComponent(video)}`;
}

function mapBlogApiResponse(slug: string, response: z.infer<typeof apiBlogResponseSchema>): BlogPost | null {
  if (!response.success) {
    return null;
  }

  const { content, sidebar, comments } = response.data;
  const contentText = stripHtml(content.body);
  const excerpt = contentText.length > 160 ? `${contentText.slice(0, 157)}...` : contentText;
  const commentItems = comments?.data ?? [];

  return {
    id: `blog-${slug}`,
    slug,
    title: content.title,
    excerpt,
    publishedAt: content.published_date,
    author: {
      name: content.author.name,
      avatarInitials: getInitials(content.author.name),
      dp: content.author.dp,
    },
    category: content.category,
    stats: [
      { label: 'Likes', value: formatCompactNumber(content.totalLikes) },
      { label: 'Comments', value: formatCompactNumber(content.totalComments) },
    ],
    tags: content.tags.map((tag) => tag.name),
    hero: {
      title: content.title,
      subtitle: excerpt,
      videoUrl: getYoutubeEmbedUrl(content.video),
      thumbnail: content.thumbnail,
    },
    content: [],
    contentHtml: normalizeHtml(content.body),
    tableOfContents: [],
    tableOfContentsHtml: sidebar?.contentNavigator ? normalizeHtml(sidebar.contentNavigator) : undefined,
    comments: commentItems.map((comment, index) => ({
      id: `${slug}-comment-${index + 1}`,
      author: comment.userName,
      avatarInitials: getInitials(comment.userName),
      postedAt: formatCommentDate(comment.commentOn),
      body: comment.commnt ?? comment.comment ?? '',
      likes: formatCompactNumber(comment.totalLikes),
      userDp: comment.userDp,
    })),
    commentsTotal: comments?.totalComments ?? content.totalComments,
    allowComments: comments?.allowComments ?? false,
    showComments: comments?.showComments ?? false,
    sidebarAd: sidebar?.ad,
    youtubeChannel: sidebar?.youtubeChannel,
    previous: content.previous
      ? {
          title: content.previous.title,
          href: `/blog/${content.previous.slug}`,
        }
      : undefined,
    next: content.next
      ? {
          title: content.next.title,
          href: `/blog/${content.next.slug}`,
        }
      : undefined,
  };
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  if (!slug) {
    return null;
  }

  const { BASE_URL } = getEnv();
  const requestHeaders = await headers();
  const cookieHeader = requestHeaders.get('cookie');
  const response = await fetch(`${BASE_URL}/api/v1/blogs/${encodeURIComponent(slug)}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      ...(cookieHeader ? { cookie: cookieHeader } : {}),
    },
    cache: 'no-store',
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch blog post. Status: ${response.status}`);
  }

  const responseData = apiBlogResponseSchema.parse(await response.json());
  return mapBlogApiResponse(slug, responseData);
}

export async function getBlogSlugs() {
  return [];
}
