import Image from 'next/image';
import Link from 'next/link';
import {
  FaArrowLeft,
  FaArrowRight,
  FaBookmark,
  FaCalendarDays,
  FaCommentDots,
  FaFacebookF,
  FaLink,
  FaRegThumbsUp,
  FaShareNodes,
  FaTag,
  FaWhatsapp,
  FaYoutube,
} from 'react-icons/fa6';

import type { BlogComment, BlogContentBlock, BlogPost } from '@/lib/blog-detail-data';

function emphasizeText(text: string, terms: string[] = []) {
  if (terms.length === 0) {
    return text;
  }

  const escapedTerms = terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(`(${escapedTerms.join('|')})`, 'gi');

  return text.split(pattern).map((part, index) => {
    const isEmphasized = terms.some((term) => term.toLowerCase() === part.toLowerCase());

    return isEmphasized ? (
      <strong key={`${part}-${index}`} className="font-semibold text-slate-900">
        {part}
      </strong>
    ) : (
      part
    );
  });
}

function BlogTable({ block }: { block: Extract<BlogContentBlock, { type: 'table' }> }) {
  return (
    <div className="my-4 w-full overflow-auto rounded-sm border border-slate-500">
      <table className="w-full border-collapse text-sm text-slate-700 lg:text-base">
        {block.table.headers && (
          <thead>
            <tr className="bg-slate-600 font-bold text-white">
              {block.table.headers.map((header) => (
                <th key={header} className="border border-slate-500 px-2 py-2 text-left">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {block.table.rows.map((row, rowIndex) => (
            <tr key={`${row.join('-')}-${rowIndex}`} className={`${rowIndex % 2 === 0 ? 'bg-slate-50' : 'bg-slate-200'} hover:bg-orange-200`}>
              {row.map((cell, cellIndex) => (
                <td key={`${cell}-${cellIndex}`} className={`border border-slate-500 px-2 py-2 ${rowIndex === block.table.rows.length - 1 && block.table.headers ? 'font-semibold' : ''}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ContentBlock({ block }: { block: BlogContentBlock }) {
  if (block.type === 'paragraph') {
    return <p className="py-3 text-sm leading-7 text-slate-700 lg:text-justify lg:text-base">{emphasizeText(block.text, block.emphasis)}</p>;
  }

  if (block.type === 'heading') {
    const headingClass = 'scroll-mt-24 text-slate-700 font-bold';

    if (block.level === 2) {
      return <h2 id={block.id} className={`${headingClass} mt-7 mb-3 text-lg lg:text-xl`}>{block.text}</h2>;
    }

    if (block.level === 3) {
      return <h3 id={block.id} className={`${headingClass} mt-6 mb-2 text-base lg:text-lg`}>{block.text}</h3>;
    }

    return <h4 id={block.id} className={`${headingClass} mt-5 mb-2 text-sm lg:text-base`}>{block.text}</h4>;
  }

  if (block.type === 'list') {
    return (
      <ul className="list-disc pb-3 pl-6 text-sm text-slate-700 lg:pl-8 lg:text-base">
        {block.items.map((item) => (
          <li key={item} className="my-2 leading-6">
            {item}
          </li>
        ))}
      </ul>
    );
  }

  if (block.type === 'table') {
    return <BlogTable block={block} />;
  }

  return (
    <div className="my-4 overflow-hidden rounded-sm border border-slate-500">
      <div className="bg-slate-600 px-3 py-2 font-semibold text-white">{block.title}</div>
      {block.items.map((item, index) => (
        <div key={item.label} className={`grid gap-2 border-t border-slate-400 px-3 py-2 text-sm lg:grid-cols-2 lg:text-base ${index % 2 === 0 ? 'bg-slate-50' : 'bg-slate-200'}`}>
          <span className="font-medium text-slate-700">{item.label}</span>
          <a href={item.href} className="text-blue-600 hover:underline" target={item.href.startsWith('http') ? '_blank' : undefined} rel={item.href.startsWith('http') ? 'noreferrer' : undefined}>
            {item.value}
          </a>
        </div>
      ))}
    </div>
  );
}

function Avatar({ initials, src, alt, accent = 'orange' }: { initials: string; src?: string; alt?: string; accent?: 'orange' | 'blue' }) {
  if (src) {
    return (
      <span className={`relative block h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 ${accent === 'orange' ? 'border-orange-500' : 'border-blue-500'}`}>
        <Image src={src} alt={alt ?? initials} fill sizes="40px" className="object-cover" unoptimized />
      </span>
    );
  }

  return (
    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${accent === 'orange' ? 'border-orange-500 bg-orange-100 text-orange-700' : 'border-blue-500 bg-blue-100 text-blue-700'} font-bold`}>
      {initials}
    </div>
  );
}

function CommentCard({ comment }: { comment: BlogComment }) {
  const accent = comment.isAdmin ? 'orange' : 'blue';

  return (
    <div className="flex items-start gap-3 lg:gap-4">
      <Avatar initials={comment.avatarInitials} src={comment.userDp} alt={comment.author} accent={accent} />
      <div className="flex-1 rounded-2xl border border-gray-100 bg-orange-50 p-4 lg:p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h4 className="font-semibold text-gray-800">{comment.author}</h4>
          <span className="text-xs text-gray-400">{comment.postedAt}</span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">{comment.body}</p>
        <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-gray-500">
          <button type="button" className="inline-flex items-center gap-1 transition hover:text-orange-600">
            <FaRegThumbsUp /> <span>{comment.likes}</span>
          </button>
          <button type="button" className="inline-flex items-center gap-1 transition hover:text-orange-600">
            <FaCommentDots /> <span>Reply</span>
          </button>
        </div>

        {comment.replies && comment.replies.length > 0 && (
          <div className={`mt-6 space-y-6 border-l ${accent === 'orange' ? 'border-orange-500' : 'border-blue-500'} pl-4 lg:pl-6`}>
            {comment.replies.map((reply) => (
              <div key={reply.id} className="flex items-start gap-3">
                <Avatar initials={reply.avatarInitials} src={reply.userDp} alt={reply.author} accent={reply.isAdmin ? 'orange' : 'blue'} />
                <div className="flex-1 rounded-xl border border-gray-100 bg-white p-4">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <h5 className="font-medium text-gray-800">{reply.author}</h5>
                    <span className="text-xs text-gray-400">{reply.postedAt}</span>
                  </div>
                  <p className="mt-2 text-sm text-gray-600">{reply.body}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function BlogDetailPageData({ blog }: { blog: BlogPost }) {
  const shareUrl = `/blog/${blog.slug}`;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-2 py-3 lg:flex-row lg:px-6 lg:py-12">
      <main className="lg:basis-[70%]">
        <article className="mb-8 min-h-[603px] rounded-sm border border-slate-200 bg-slate-100 p-4 shadow-sm">
          <h1 className="my-6 text-2xl font-bold text-slate-700 lg:text-3xl">{blog.title}</h1>

          <div className="flex flex-col items-center justify-between gap-6 border-b border-b-slate-400 pb-3 text-sm lg:flex-row lg:gap-0 lg:text-base">
            <div className="flex w-full flex-wrap items-center gap-3 lg:w-2/3 lg:gap-6">
              <div className="flex items-center gap-2">
                <Avatar initials={blog.author.avatarInitials} src={blog.author.dp} alt={blog.author.name} />
                <div>
                  <span className="block font-medium text-slate-800">{blog.author.name}</span>
                  {blog.author.role && <span className="block text-xs text-slate-500">{blog.author.role}</span>}
                </div>
              </div>
              <div className="inline-flex items-center gap-2 text-slate-700">
                <FaCalendarDays className="text-orange-500" />
                <span>{blog.publishedAt}</span>
              </div>
              <Link href={`/blogs/${blog.category.slug}`} className="inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-600 transition hover:bg-orange-200">
                <FaTag className="mr-1 text-[10px]" /> {blog.category.name}
              </Link>
            </div>

            <div className="flex w-full flex-wrap items-center justify-start gap-2 text-sm lg:w-1/3 lg:justify-end lg:text-base">
              <button type="button" className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 shadow-md transition hover:bg-slate-300" aria-label="Bookmark blog">
                <FaBookmark />
              </button>
              {blog.stats.map((stat) => (
                <button key={stat.label} type="button" className="inline-flex items-center gap-2 rounded-full bg-slate-200 px-4 py-1 shadow-md transition hover:bg-slate-300" aria-label={stat.label}>
                  {stat.label === 'Likes' ? <FaRegThumbsUp /> : <FaCommentDots />}
                  <span>{stat.value}</span>
                </button>
              ))}
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 shadow-md transition hover:bg-slate-300" aria-label="Share blog">
                <FaShareNodes />
              </a>
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="relative aspect-video overflow-hidden rounded-md border-2 border-black bg-slate-100">
              {blog.hero.thumbnail ? (
                <Image src={blog.hero.thumbnail} alt={blog.title} fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" unoptimized />
              ) : (
                <div className="flex h-full flex-col justify-center bg-gradient-to-br from-orange-100 via-white to-slate-200 p-6">
                  <span className="mb-3 inline-flex w-fit rounded-full bg-orange-500 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">{blog.category.name}</span>
                  <h2 className="text-xl font-bold text-slate-800">{blog.hero.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{blog.hero.subtitle}</p>
                </div>
              )}
            </div>
            {blog.hero.videoUrl && (
              <div className="aspect-video overflow-hidden rounded-md border-2 border-black bg-slate-100">
                <iframe className="h-full w-full" src={blog.hero.videoUrl} title={`${blog.title} video`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
              </div>
            )}
          </div>

          {blog.contentHtml ? (
            <div className="mt-4 [&_a]:text-blue-600 [&_a]:hover:underline [&_ol]:list-decimal [&_ol]:pl-8 [&_p]:py-3 [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-slate-500 [&_td]:px-2 [&_td]:py-2 [&_th]:border [&_th]:border-slate-500 [&_th]:bg-slate-600 [&_th]:px-2 [&_th]:py-2 [&_th]:text-left [&_th]:text-white [&_ul]:list-disc [&_ul]:pl-8" dangerouslySetInnerHTML={{ __html: blog.contentHtml }} />
          ) : (
            <div className="mt-4">{blog.content.map((block, index) => <ContentBlock key={`${block.type}-${index}`} block={block} />)}</div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-start gap-2 text-sm lg:text-base">
            <span className="inline-flex items-center gap-2 bg-black px-4 py-1 text-sm font-semibold text-white"><FaTag /> Tags</span>
            {blog.tags.map((tag) => (
              <Link key={tag} href={`/blogs?tag=${encodeURIComponent(tag.toLowerCase())}`} className="inline-block bg-slate-300 px-4 py-1 text-sm transition-all duration-200 hover:bg-orange-500 hover:text-white">
                {tag}
              </Link>
            ))}
          </div>

          <div className="mt-6 flex items-stretch justify-between border-t border-t-slate-500 pt-4 text-sm lg:text-base">
            {blog.previous && (
              <Link href={blog.previous.href} className="group flex w-1/2 flex-col items-start justify-center gap-2 border-r border-r-slate-300 pr-4">
                <span className="inline-flex items-center gap-2 font-semibold"><FaArrowLeft /> Previous</span>
                <span className="text-blue-600 group-hover:underline">{blog.previous.title}</span>
              </Link>
            )}
            {blog.next && (
              <Link href={blog.next.href} className="group flex w-1/2 flex-col items-end justify-center gap-2 pl-4 text-right">
                <span className="inline-flex items-center gap-2 font-semibold">Next <FaArrowRight /></span>
                <span className="text-blue-600 group-hover:underline">{blog.next.title}</span>
              </Link>
            )}
          </div>
        </article>

        <section className="rounded-sm border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mx-auto max-w-4xl">
            <div className="mb-4 px-4 pt-4">
              <h2 className="text-lg font-bold text-gray-800 md:text-xl">Comments ({blog.commentsTotal})</h2>
              <p className="mt-1 text-sm text-gray-500">Join the discussion and share your thoughts.</p>
            </div>
            {blog.allowComments && (
              <form className="mb-10 space-y-4 rounded-md border border-gray-100 bg-white p-6 shadow-md">
                <textarea rows={4} placeholder="Write your comment..." className="w-full resize-none rounded-xl border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <button type="button" className="rounded-md bg-orange-600 px-6 py-2 font-medium text-white transition duration-200 hover:bg-orange-700">
                  Post Comment
                </button>
              </form>
            )}
            {blog.showComments && (
              <div className="space-y-8">
                {blog.comments.map((comment) => (
                  <CommentCard key={comment.id} comment={comment} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <aside className="lg:basis-[30%]">
        <div className="sticky top-20 space-y-8">
          <nav className="min-h-80 rounded-sm border border-slate-200 bg-white p-4 shadow-sm" aria-label="Blog contents">
            <h3 className="mb-2 border-b border-b-slate-400 pb-2 text-xl font-semibold">📑 Contents</h3>
            {blog.tableOfContentsHtml ? (
              <div className="[&_a]:hover:underline [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-8 [&_ol_ol]:mt-2 [&_ol_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-4 text-blue-600" dangerouslySetInnerHTML={{ __html: blog.tableOfContentsHtml }} />
            ) : (
              <ol className="list-decimal space-y-2 pl-8 text-blue-600">
                {blog.tableOfContents.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="hover:underline">{item.title}</a>
                    {item.children && (
                      <ol className="mt-2 list-decimal space-y-2 pl-6">
                        {item.children.map((child) => (
                          <li key={child.id}>
                            <a href={`#${child.id}`} className="hover:underline">{child.title}</a>
                          </li>
                        ))}
                      </ol>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </nav>

          <div className="rounded-sm border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-slate-800">Share this article</h3>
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

          {blog.sidebarAd && (
            <a href={blog.sidebarAd.link} className="block overflow-hidden rounded-sm border border-slate-200 bg-white p-2 shadow-sm">
              <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-sm"><Image src={blog.sidebarAd.img} alt="Advertisement" fill sizes="(max-width: 1024px) 100vw, 30vw" className="object-cover" unoptimized /></span>
            </a>
          )}

          {blog.youtubeChannel && (
            <div className="rounded-sm border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-center gap-4">
                <Avatar initials="SP" src={blog.youtubeChannel.logo} alt={blog.youtubeChannel.name} />
                <div>
                  <span className="block text-lg font-bold text-slate-700">{blog.youtubeChannel.name}</span>
                  <span className="text-slate-500">{blog.youtubeChannel.totalSubscribers.toLocaleString('en-IN')}+ Subscribers</span>
                </div>
              </div>
              <a href={blog.youtubeChannel.link} target="_blank" rel="noreferrer" className="flex w-full items-center justify-center gap-2 rounded-sm bg-red-500 p-2 text-center font-semibold uppercase text-white transition-all duration-100 hover:bg-red-400">
                <FaYoutube /> Subscribe
              </a>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
