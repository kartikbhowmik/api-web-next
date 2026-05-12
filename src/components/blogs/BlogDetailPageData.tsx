import type React from 'react';
import Link from 'next/link';
import {
  FaArrowLeft,
  FaArrowRight,
  FaBookmark,
  FaCalendarDays,
  FaClock,
  FaCommentDots,
  FaFacebookF,
  FaLink,
  FaShareNodes,
  FaTags,
  FaThumbsUp,
  FaUser,
  FaWhatsapp,
  FaYoutube,
} from 'react-icons/fa6';

export type BlogLink = {
  label: string;
  href: string;
};

export type BlogSection = {
  id?: string;
  title?: string;
  body?: string[];
  bullets?: string[];
  table?: {
    title?: string;
    rows: Array<{ label: string; value: string }>;
  };
  links?: BlogLink[];
};

export type BlogComment = {
  id: string | number;
  author: string;
  message: string;
  date?: string;
  likes?: number;
  replies?: Array<{
    id: string | number;
    author: string;
    message: string;
    date?: string;
  }>;
};

export type BlogDetail = {
  id: number | string;
  title: string;
  slug: string;
  date?: string;
  category?: string;
  cat_slug?: string;
  excerpt?: string;
  description?: string;
  author?: string;
  authorAvatar?: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  readTime?: string;
  likes?: number;
  commentsCount?: number;
  bookmarksCount?: number;
  tags?: string[];
  sections?: BlogSection[];
  importantLinks?: BlogLink[];
  previous?: { title: string; slug: string };
  next?: { title: string; slug: string };
  relatedBlogs?: Array<{ title: string; slug: string }>;
  comments?: BlogComment[];
};

type BlogDetailPageDataProps = {
  blog?: BlogDetail | null;
  errorMessage?: string | null;
};

function getCategoryPath(slug?: string) {
  return slug ? `/blogs/${slug}` : '/blogs';
}

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part.at(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function MetricButton({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button type="button" className="inline-flex items-center gap-2 rounded-full bg-slate-200 px-3 py-1 text-sm text-slate-700 shadow-sm transition hover:bg-slate-300">
      {icon}
      <span>{label}</span>
    </button>
  );
}

function SectionBlock({ section }: { section: BlogSection }) {
  return (
    <section id={section.id} className="scroll-mt-24">
      {section.title && <h2 className="mb-3 mt-7 text-lg font-bold text-slate-700 lg:text-xl">{section.title}</h2>}

      {section.body?.map((paragraph) => (
        <p key={paragraph} className="mb-4 text-sm leading-7 text-slate-700 lg:text-base lg:text-justify">
          {paragraph}
        </p>
      ))}

      {section.bullets && (
        <ul className="mb-5 list-disc space-y-2 pl-6 text-sm text-slate-700 lg:pl-8 lg:text-base">
          {section.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      )}

      {section.table && (
        <div className="mb-5 overflow-hidden rounded-sm border border-slate-500">
          {section.table.title && <div className="bg-slate-800 px-3 py-2 text-sm font-semibold text-white">{section.table.title}</div>}
          <table className="w-full border-collapse text-sm text-slate-800 lg:text-base">
            <tbody>
              {section.table.rows.map((row, index) => (
                <tr key={`${row.label}-${row.value}`} className={`${index % 2 === 0 ? 'bg-slate-50' : 'bg-slate-200'} transition hover:bg-orange-200`}>
                  <td className="w-2/5 border border-slate-500 px-2 py-2 font-medium">{row.label}</td>
                  <td className="border border-slate-500 px-2 py-2">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {section.links && (
        <div className="mb-5 overflow-hidden rounded-sm border border-slate-500">
          <table className="w-full border-collapse text-sm text-slate-800 lg:text-base">
            <tbody>
              {section.links.map((link, index) => (
                <tr key={`${link.label}-${link.href}`} className={`${index % 2 === 0 ? 'bg-slate-50' : 'bg-slate-200'} transition hover:bg-orange-200`}>
                  <td className="border border-slate-500 px-2 py-2">{link.label}</td>
                  <td className="border border-slate-500 px-2 py-2 text-center">
                    <a className="font-medium text-blue-600 hover:underline" href={link.href} target={link.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                      Click Here
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Comments({ comments = [] }: { comments?: BlogComment[] }) {
  return (
    <section className="rounded-sm border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-5 px-2 pt-2">
        <h2 className="text-lg font-bold text-gray-800 md:text-xl">Comments ({comments.length})</h2>
        <p className="mt-1 text-sm text-gray-500">Join the discussion and share your thoughts.</p>
      </div>

      <form className="mb-8 rounded-md border border-gray-100 bg-white p-5 shadow-md">
        <textarea
          rows={4}
          placeholder="Write your comment..."
          className="w-full resize-none rounded-xl border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
        <button type="submit" className="mt-4 rounded-md bg-orange-600 px-6 py-2 font-medium text-white transition hover:bg-orange-700">
          Post Comment
        </button>
      </form>

      {comments.length > 0 ? (
        <div className="space-y-8">
          {comments.map((comment) => (
            <article key={comment.id} className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-orange-500 bg-orange-100 font-bold text-orange-700">
                {initials(comment.author)}
              </div>
              <div className="flex-1 rounded-2xl border border-gray-100 bg-orange-50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold text-gray-800">{comment.author}</h3>
                  <span className="text-xs text-gray-400">{comment.date ?? 'Just now'}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{comment.message}</p>
                <div className="mt-4 flex items-center gap-6 text-sm text-gray-500">
                  <button type="button" className="inline-flex items-center gap-1 transition hover:text-orange-600">
                    <FaThumbsUp /> <span>{comment.likes ?? 0}</span>
                  </button>
                  <button type="button" className="inline-flex items-center gap-1 transition hover:text-orange-600">
                    <FaCommentDots /> <span>Reply</span>
                  </button>
                </div>
                {comment.replies && (
                  <div className="mt-6 space-y-5 border-l border-orange-500 pl-6">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-blue-500 bg-blue-50 text-xs font-bold text-blue-700">
                          {initials(reply.author)}
                        </div>
                        <div className="flex-1 rounded-xl border border-gray-100 bg-white p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-medium text-gray-800">{reply.author}</h4>
                            <span className="text-xs text-gray-400">{reply.date ?? 'Just now'}</span>
                          </div>
                          <p className="mt-2 text-sm text-gray-600">{reply.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No comments yet. Be the first to comment.</div>
      )}
    </section>
  );
}

export default function BlogDetailPageData({ blog, errorMessage }: BlogDetailPageDataProps) {
  if (!blog) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16 text-center">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-red-700">
          <h1 className="text-2xl font-bold">Blog unavailable</h1>
          <p className="mt-3">{errorMessage ?? 'Unable to load this blog right now.'}</p>
          <Link href="/blogs" className="mt-6 inline-flex rounded-md bg-orange-500 px-5 py-2 font-medium text-white hover:bg-orange-600">
            Back to Blogs
          </Link>
        </div>
      </main>
    );
  }

  const sections = blog.sections ?? [];
  const summary = blog.description ?? blog.excerpt;
  const shareUrl = `/blog/${blog.slug}`;

  return (
    <main className="bg-gray-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-2 py-4 lg:flex-row lg:px-6 lg:py-12">
        <article className="lg:basis-[70%]">
          {errorMessage && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800" role="alert">
              {errorMessage}
            </div>
          )}

          <div className="mb-8 min-h-[603px] rounded-sm border border-slate-200 bg-slate-200 p-4 shadow-sm">
            <h1 className="my-6 text-2xl font-bold text-slate-700 lg:text-3xl">{blog.title}</h1>

            <div className="flex flex-col items-start justify-between gap-6 border-b border-b-slate-400 pb-3 text-sm lg:flex-row lg:items-center lg:gap-0 lg:text-base">
              <div className="flex w-full flex-wrap items-center gap-3 lg:w-2/3 lg:gap-6">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-red-500 bg-white text-sm font-bold text-orange-600">
                    {blog.authorAvatar ? blog.author?.at(0) ?? <FaUser /> : initials(blog.author ?? 'Solved PYQs')}
                  </div>
                  <span>{blog.author ?? 'Solved PYQs Team'}</span>
                </div>
                <div className="inline-flex items-center gap-2">
                  <FaCalendarDays />
                  <span>{blog.date ?? 'Date unavailable'}</span>
                </div>
                {blog.readTime && (
                  <div className="inline-flex items-center gap-2">
                    <FaClock />
                    <span>{blog.readTime}</span>
                  </div>
                )}
                {blog.category && (
                  <Link href={getCategoryPath(blog.cat_slug)} className="inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-600 transition hover:bg-orange-200">
                    <FaTags className="mr-1 text-[10px]" />
                    {blog.category}
                  </Link>
                )}
              </div>
              <div className="flex w-full flex-wrap items-center justify-start gap-2 lg:w-1/3 lg:justify-end">
                <MetricButton icon={<FaBookmark />} label={String(blog.bookmarksCount ?? 0)} />
                <MetricButton icon={<FaThumbsUp />} label={String(blog.likes ?? 0)} />
                <MetricButton icon={<FaCommentDots />} label={String(blog.commentsCount ?? blog.comments?.length ?? 0)} />
                <MetricButton icon={<FaShareNodes />} label="Share" />
              </div>
            </div>

            {summary && <p className="py-6 text-sm leading-7 text-slate-700 lg:text-base lg:text-justify">{summary}</p>}

            <div className="mb-6 grid gap-4 lg:grid-cols-2">
              <div className="flex aspect-video items-center justify-center rounded-md border border-slate-300 bg-slate-100 text-center text-slate-500">
                {blog.thumbnailUrl ? 'Blog thumbnail' : 'Thumbnail will appear here'}
              </div>
              <div className="flex aspect-video flex-col items-center justify-center rounded-md border border-slate-300 bg-slate-900 p-6 text-center text-white">
                <FaYoutube className="mb-3 text-4xl text-red-500" />
                {blog.videoUrl ? (
                  <a href={blog.videoUrl} className="font-semibold hover:underline" target="_blank" rel="noreferrer">
                    Watch video explanation
                  </a>
                ) : (
                  <span className="font-semibold">Video explanation coming soon</span>
                )}
              </div>
            </div>

            {sections.map((section) => (
              <SectionBlock key={section.id ?? section.title} section={section} />
            ))}

            {blog.importantLinks && blog.importantLinks.length > 0 && <SectionBlock section={{ id: 'important-links-n-notice', title: 'Important Links & Notice', links: blog.importantLinks }} />}

            {blog.tags && blog.tags.length > 0 && (
              <div id="tags-section" className="mt-6 flex flex-wrap items-center gap-2 text-sm lg:text-base">
                <span className="inline-flex items-center gap-2 bg-black px-4 py-1 text-sm font-semibold text-white">
                  <FaTags /> Tags
                </span>
                {blog.tags.map((tag) => (
                  <Link key={tag} href={`/blogs?tag=${encodeURIComponent(tag)}`} className="inline-block bg-slate-300 px-4 py-1 text-sm transition hover:bg-orange-500 hover:text-white">
                    {tag}
                  </Link>
                ))}
              </div>
            )}

            {(blog.previous || blog.next) && (
              <nav className="mt-6 flex items-stretch justify-between border-t border-t-slate-500 pt-4 text-sm lg:text-base" aria-label="Previous and next blogs">
                <div className="w-1/2 border-r border-r-slate-300 pr-4">
                  {blog.previous && (
                    <Link href={`/blog/${blog.previous.slug}`} className="group flex flex-col items-start gap-2">
                      <span className="inline-flex items-center gap-2 font-semibold"><FaArrowLeft /> Previous</span>
                      <span className="text-blue-600 group-hover:underline">{blog.previous.title}</span>
                    </Link>
                  )}
                </div>
                <div className="w-1/2 pl-4 text-right">
                  {blog.next && (
                    <Link href={`/blog/${blog.next.slug}`} className="group flex flex-col items-end gap-2">
                      <span className="inline-flex items-center gap-2 font-semibold">Next <FaArrowRight /></span>
                      <span className="text-blue-600 group-hover:underline">{blog.next.title}</span>
                    </Link>
                  )}
                </div>
              </nav>
            )}
          </div>

          <Comments comments={blog.comments} />
        </article>

        <aside className="space-y-8 lg:basis-[30%]">
          <div className="rounded-sm border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-slate-800">Share this blog</h2>
            <div className="grid grid-cols-3 gap-3 text-center text-sm">
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} className="rounded-xl p-3 transition hover:bg-blue-50">
                <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white"><FaFacebookF /></span>
                <span className="mt-2 block">Facebook</span>
              </a>
              <a href={`https://wa.me/?text=${encodeURIComponent(`${blog.title} ${shareUrl}`)}`} className="rounded-xl p-3 transition hover:bg-green-50">
                <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-green-500 text-white"><FaWhatsapp /></span>
                <span className="mt-2 block">WhatsApp</span>
              </a>
              <a href={shareUrl} className="rounded-xl p-3 transition hover:bg-gray-100">
                <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-gray-700 text-white"><FaLink /></span>
                <span className="mt-2 block">Copy</span>
              </a>
            </div>
          </div>

          {sections.length > 0 && (
            <div className="sticky top-20 rounded-sm border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="mb-3 font-bold text-slate-800">Blog Navigation</h2>
              <ol className="list-inside list-decimal space-y-2 text-sm text-blue-600">
                {sections
                  .filter((section) => section.id && section.title)
                  .map((section) => (
                    <li key={section.id}>
                      <a href={`#${section.id}`} className="hover:underline">
                        {section.title}
                      </a>
                    </li>
                  ))}
              </ol>
            </div>
          )}

          {blog.relatedBlogs && blog.relatedBlogs.length > 0 && (
            <div className="rounded-sm border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="mb-4 text-lg font-bold text-slate-800">Related Blogs</h2>
              <div className="space-y-3">
                {blog.relatedBlogs.map((related) => (
                  <Link key={related.slug} href={`/blog/${related.slug}`} className="block rounded-lg border border-slate-100 p-3 text-sm font-medium text-slate-700 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600">
                    {related.title}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-sm border border-slate-200 bg-white p-4 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full border-2 border-red-400 bg-orange-50 font-bold text-orange-600">SP</div>
            <span className="block text-lg font-bold text-slate-700">Solved PYQs</span>
            <span className="text-slate-500">10062+ Subscribers</span>
            <a href="https://youtube.com/@solved-pyqs" target="_blank" rel="noreferrer" className="mt-3 block rounded-sm bg-red-500 p-2 text-center font-semibold uppercase text-white transition hover:bg-red-400">
              Subscribe
            </a>
          </div>
        </aside>
      </div>
    </main>
  );
}
