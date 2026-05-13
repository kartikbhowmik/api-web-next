'use client';

import { useMemo, useState } from 'react';
import {
  FaCommentDots,
  FaCopy,
  FaEllipsis,
  FaFacebookF,
  FaInstagram,
  FaRegStar,
  FaRegThumbsUp,
  FaShareNodes,
  FaStar,
  FaWhatsapp,
  FaXmark,
} from 'react-icons/fa6';

import type { BlogStat } from '@/lib/blog-detail-data';

type BlogHeaderActionsProps = {
  stats: BlogStat[];
  title: string;
  sharePath: string;
};

export default function BlogHeaderActions({ stats, title, sharePath }: BlogHeaderActionsProps) {
  const [isStarred, setIsStarred] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [copyLabel, setCopyLabel] = useState('Copy link');
  const [currentUrl, setCurrentUrl] = useState(sharePath);

  function openSharePopup() {
    setCurrentUrl(new URL(sharePath, window.location.origin).toString());
    setIsShareOpen(true);
  }

  const encodedUrl = encodeURIComponent(currentUrl);
  const encodedShareText = encodeURIComponent(`${title} ${currentUrl}`);

  const shareOptions = useMemo(
    () => [
      {
        label: 'Facebook',
        href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
        icon: <FaFacebookF />,
        iconClassName: 'bg-blue-600 text-white',
      },
      {
        label: 'WhatsApp',
        href: `https://wa.me/?text=${encodedShareText}`,
        icon: <FaWhatsapp />,
        iconClassName: 'bg-green-500 text-white',
      },
    ],
    [encodedShareText, encodedUrl]
  );

  async function copyShareLink() {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(currentUrl);
      setCopyLabel('Copied!');
      window.setTimeout(() => setCopyLabel('Copy link'), 1800);
    }
  }

  async function openNativeShare() {
    if (navigator.share) {
      await navigator.share({ title, text: title, url: currentUrl });
      setIsShareOpen(false);
      return;
    }

    await copyShareLink();
  }

  return (
    <div className="flex w-full flex-wrap items-center justify-start gap-2 text-sm lg:w-1/3 lg:justify-end lg:text-base">
      <button
        type="button"
        onClick={() => setIsStarred((value) => !value)}
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-200 shadow-md transition hover:bg-slate-300"
        aria-label={isStarred ? 'Remove saved blog' : 'Save blog'}
        aria-pressed={isStarred}
      >
        {isStarred ? <FaStar className="text-yellow-500" /> : <FaRegStar />}
      </button>
      {stats.map((stat) => (
        <button key={stat.label} type="button" className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-slate-200 px-4 py-1 shadow-md transition hover:bg-slate-300" aria-label={stat.label}>
          {stat.label === 'Likes' ? <FaRegThumbsUp /> : <FaCommentDots />}
          <span>{stat.value}</span>
        </button>
      ))}
      <button
        type="button"
        onClick={openSharePopup}
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-200 shadow-md transition hover:bg-slate-300"
        aria-label="Share blog"
        aria-expanded={isShareOpen}
      >
        <FaShareNodes />
      </button>

      {isShareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center blog-share-backdrop bg-black/20 p-4 backdrop-blur-[1px]" onClick={() => setIsShareOpen(false)} role="presentation">
          <div className="w-full max-w-sm origin-center scale-100 rounded-2xl bg-white p-5 shadow-2xl ring-1 ring-black/5 blog-share-panel transition duration-200" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label="Share this blog">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Share this blog</h2>
                <p className="text-sm text-slate-500">Choose where you want to share it.</p>
              </div>
              <button type="button" onClick={() => setIsShareOpen(false)} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200" aria-label="Close share options">
                <FaXmark />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              {shareOptions.map((option) => (
                <a key={option.label} href={option.href} target="_blank" rel="noreferrer" className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-100 p-3 font-medium text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-md">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full ${option.iconClassName}`}>{option.icon}</span>
                  {option.label}
                </a>
              ))}
              <button type="button" onClick={openNativeShare} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-100 p-3 font-medium text-slate-700 transition hover:-translate-y-0.5 hover:bg-pink-50 hover:shadow-md">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 text-white"><FaInstagram /></span>
                Instagram
              </button>
              <button type="button" onClick={copyShareLink} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-100 p-3 font-medium text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-md">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700 text-white"><FaCopy /></span>
                {copyLabel}
              </button>
              <button type="button" onClick={openNativeShare} className="col-span-2 flex cursor-pointer items-center justify-center gap-3 rounded-xl bg-orange-500 p-3 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-md">
                <FaEllipsis /> More options
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
