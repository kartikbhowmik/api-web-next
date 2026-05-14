'use client';

/* eslint-disable @next/next/no-img-element */

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  FaArrowLeft,
  FaArrowRight,
  FaDownload,
  FaInstagram,
  FaLink,
  FaComment,
  FaRegClock,
  FaRegComment,
  FaRegStar,
  FaRegThumbsUp,
  FaRegPlusSquare,
  FaWhatsapp,
} from 'react-icons/fa';

import type { CourseClassDetail, CourseClassListItem, YouTubeChannelInfo } from '@/lib/course-page-data';

type Note = {
  name: string;
  size: string;
  fileKey: string;
};

type Comment = {
  userDp: string;
  userName: string;
  commnt: string;
  commentOn: string;
  totalLikes: number;
};

type CommentsData = {
  allowComments: boolean;
  showComments: boolean;
  totalComments: number;
  comments: Comment[];
};

type TabKey = 'overview' | 'notes' | 'comments' | 'classes';

type LoadState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

type CourseStudyPageProps = {
  courseSlug: string;
  currentClassSlug: string;
  currentClass: CourseClassDetail;
  allClasses: CourseClassListItem[];
  channel: YouTubeChannelInfo | null;
  channelError?: string | null;
};

const loadingDelayMs = 180;

function courseClassPath(courseSlug: string, classSlug?: string) {
  return classSlug ? `/course/${courseSlug}/${classSlug}` : `/course/${courseSlug}`;
}

function formatCount(value: number) {
  return new Intl.NumberFormat('en', {
    notation: value >= 10000 ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(value);
}

function formatCommentTime(value: string) {
  const date = new Date(Number(value));

  if (Number.isNaN(date.getTime())) {
    return 'Recently';
  }

  return new Intl.DateTimeFormat('en', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function getYouTubeEmbedUrl(videoValue: string) {
  const trimmed = videoValue.trim();

  try {
    const url = new URL(trimmed);
    const videoId = url.hostname.includes('youtu.be') ? url.pathname.slice(1) : url.searchParams.get('v');

    if (videoId) {
      return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`;
    }

    if (url.hostname.includes('youtube.com') && url.pathname.startsWith('/embed/')) {
      return trimmed;
    }
  } catch {
    // Plain YouTube IDs are supported below.
  }

  return `https://www.youtube.com/embed/${encodeURIComponent(trimmed)}`;
}


async function downloadNote(fileKey: string) {
  const response = await fetch(`/api/v1/s3/get-file?key=${encodeURIComponent(fileKey)}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok || typeof payload?.url !== 'string') {
    throw new Error(payload?.error || 'Unable to create download link.');
  }

  window.open(payload.url, '_blank', 'noopener,noreferrer');
}

async function readApiData<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || 'Unable to load data. Please try again.');
  }

  return payload.data as T;
}

export default function CourseStudyPage({
  courseSlug,
  currentClassSlug,
  currentClass,
  allClasses,
  channel,
  channelError,
}: CourseStudyPageProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [toastVisible, setToastVisible] = useState(false);
  const [tabChanging, setTabChanging] = useState(false);
  const [notesState, setNotesState] = useState<LoadState<Note[]>>({ data: null, loading: false, error: null });
  const [commentsState, setCommentsState] = useState<LoadState<CommentsData>>({ data: null, loading: false, error: null });

  const currentIndex = allClasses.findIndex((item) => item.slug === currentClassSlug);
  const previousClass = currentIndex > 0 ? allClasses[currentIndex - 1] : null;
  const nextClass = currentIndex >= 0 && currentIndex < allClasses.length - 1 ? allClasses[currentIndex + 1] : null;
  const embedUrl = useMemo(() => getYouTubeEmbedUrl(currentClass.classVdo), [currentClass.classVdo]);
  const shareText = encodeURIComponent(currentClass.title);

  async function loadNotes() {
    if (notesState.data || notesState.loading) return;

    setNotesState({ data: null, loading: true, error: null });

    try {
      const notes = await readApiData<Note[]>(`/api/v1/courses/${courseSlug}/class/${currentClassSlug}/notes`);
      setNotesState({ data: notes, loading: false, error: null });
    } catch (error) {
      setNotesState({ data: null, loading: false, error: error instanceof Error ? error.message : 'Unable to load notes.' });
    }
  }

  async function loadComments() {
    if (commentsState.data || commentsState.loading) return;

    setCommentsState({ data: null, loading: true, error: null });

    try {
      const comments = await readApiData<CommentsData>(`/api/v1/courses/${courseSlug}/class/${currentClassSlug}/comments`);
      setCommentsState({ data: comments, loading: false, error: null });
    } catch (error) {
      setCommentsState({ data: null, loading: false, error: error instanceof Error ? error.message : 'Unable to load comments.' });
    }
  }

  function selectTab(tab: TabKey) {
    setTabChanging(true);
    setActiveTab(tab);

    window.setTimeout(() => {
      setTabChanging(false);
      if (tab === 'notes') void loadNotes();
      if (tab === 'comments') void loadComments();
    }, loadingDelayMs);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setToastVisible(true);
      window.setTimeout(() => setToastVisible(false), 3000);
    } catch {
      setToastVisible(false);
    }
  }

  const tabButtonClass = (tab: TabKey) =>
    `cursor-pointer py-2 px-5 lg:px-6 hover:bg-orange-400 hover:text-white transition-colors duration-300 ${
      activeTab === tab ? 'bg-orange-500 text-white font-semibold' : 'text-slate-700'
    }`;

  return (
    <div className="bg-gray-100">
      <div className="flex flex-col lg:flex-row gap-4 max-w-7xl mx-auto lg:px-6 lg:py-12">
        <main className="lg:basis-[70%]">
          <div className="bg-white lg:shadow-sm lg:border lg:rounded-sm min-h-[500px] lg:min-h-[955px] overflow-hidden">
            <div className="bg-slate-200 aspect-video border border-slate-600">
              <iframe
                className="w-full h-full"
                src={embedUrl}
                title={currentClass.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>

            <div className="bg-slate-200 shadow-md flex items-center justify-between lg:justify-normal text-sm lg:text-base">
              <button type="button" onClick={() => selectTab('overview')} className={tabButtonClass('overview')}>
                Overview
              </button>
              <button type="button" onClick={() => selectTab('notes')} className={tabButtonClass('notes')}>
                Notes
              </button>
              <button type="button" onClick={() => selectTab('comments')} className={tabButtonClass('comments')}>
                Comments
              </button>
              <button type="button" onClick={() => selectTab('classes')} className={`lg:hidden ${tabButtonClass('classes')}`} aria-label="Show all classes">
                <FaRegPlusSquare />
              </button>
            </div>

            <div className="min-h-[350px] lg:min-h-[600px] relative">
              <div className={`w-fit transition-all duration-500 ${toastVisible ? 'translate-y-2 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
                <div className="flex items-center gap-3 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-2xl">
                  <span className="text-green-400 text-lg">✓</span>
                  <span className="text-sm font-medium">Link copied successfully!</span>
                </div>
              </div>

              {tabChanging && <TabLoading />}

              {activeTab === 'overview' && (
                <section className="-mt-6">
                  <div className="flex items-center justify-between px-4 lg:px-6 text-sm">
                    <div className="flex items-center gap-2">
                      <button type="button" className="cursor-pointer group w-8 h-8 flex items-center justify-center rounded-full bg-blue-200 hover:bg-blue-500 text-blue-500 transition-all duration-300 shadow-md" aria-label="Bookmark class">
                        <FaRegStar className="group-hover:text-white" />
                      </button>
                      <a href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noreferrer" className="group w-8 h-8 flex items-center justify-center rounded-full bg-green-200 hover:bg-green-500 transition-all duration-300 shadow-md" aria-label="Share on WhatsApp">
                        <FaWhatsapp className="text-green-600 group-hover:text-white" />
                      </a>
                      <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="group w-8 h-8 flex items-center justify-center rounded-full bg-pink-200 hover:bg-pink-500 transition-all duration-300 shadow-md" aria-label="Open Instagram">
                        <FaInstagram className="text-pink-600 group-hover:text-white" />
                      </a>
                      <button type="button" onClick={copyLink} className="cursor-pointer group w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-800 transition-all duration-300 shadow-md" aria-label="Copy link">
                        <FaLink className="text-gray-600 group-hover:text-white" />
                      </button>
                    </div>
                    <span className="text-orange-500 inline-flex items-center gap-1">
                      <FaRegClock />
                      {currentClass.publishDate}
                    </span>
                  </div>

                  <h1 className="lg:text-2xl text-slate-700 font-semibold mt-6 px-6">{currentClass.title}</h1>
                  <div
                    className="course-body px-6 pt-4 pb-8 text-slate-700 text-sm lg:text-base leading-6"
                    dangerouslySetInnerHTML={{ __html: currentClass.body }}
                  />
                </section>
              )}

              {activeTab === 'notes' && <NotesPanel state={notesState} />}
              {activeTab === 'comments' && <CommentsPanel state={commentsState} />}
              {activeTab === 'classes' && <MobileClasses courseSlug={courseSlug} currentClassSlug={currentClassSlug} allClasses={allClasses} />}
            </div>

            <div className="flex items-stretch justify-between border-t border-t-slate-300 pt-4 text-sm lg:text-base p-6">
              <div className="w-1/2 border-r border-r-slate-200 pr-4">
                {previousClass ? (
                  <Link href={courseClassPath(courseSlug, previousClass.slug)} className="group flex flex-col items-start justify-center gap-2">
                    <span className="font-semibold"><FaArrowLeft className="inline" /> Previous</span>
                    <span className="text-blue-600 group-hover:underline pr-4">{previousClass.name}</span>
                  </Link>
                ) : (
                  <span className="text-slate-400">No previous class</span>
                )}
              </div>
              <div className="w-1/2 pl-4 text-right">
                {nextClass ? (
                  <Link href={courseClassPath(courseSlug, nextClass.slug)} className="group flex flex-col items-end justify-center gap-2">
                    <span className="font-semibold">Next <FaArrowRight className="inline" /></span>
                    <span className="text-blue-600 group-hover:underline pl-4 text-right">{nextClass.name}</span>
                  </Link>
                ) : (
                  <span className="text-slate-400">No next class</span>
                )}
              </div>
            </div>
          </div>
        </main>

        <aside className="lg:basis-[30%] p-2 lg:p-0">
          <div className="bg-white hidden lg:flex flex-col shadow-sm rounded-sm h-80 mb-8 border border-orange-400">
            <h2 className="text-lg py-1.5 font-bold bg-orange-400 text-center text-white">All Classes</h2>
            <div className="flex-1 overflow-y-auto">
              <ClassList courseSlug={courseSlug} currentClassSlug={currentClassSlug} allClasses={allClasses} desktop />
            </div>
          </div>

          <div className="bg-white aspect-square p-4 shadow-sm border border-slate-200 rounded-sm mb-8">
            <a href={currentClass.ad.link} target="_blank" rel="noreferrer">
              <img src={currentClass.ad.img} alt="Course advertisement" className="w-full h-full object-cover" />
            </a>
          </div>

          <div className="bg-white flex items-center justify-center flex-col aspect-video p-4 shadow-sm border border-slate-200 rounded-sm">
            {channel ? (
              <>
                <div className="flex items-center justify-center gap-4 mb-2">
                  <div className="aspect-square rounded-full border-2 border-red-400 w-20 overflow-hidden">
                    <img src={channel.logo} alt={`${channel.name} logo`} className="block w-full h-full object-cover" />
                  </div>
                  <div>
                    <span className="block font-bold text-lg text-slate-700">{channel.name}</span>
                    <span className="text-slate-500">{formatCount(channel.totalSubscribers)}+ Subscribers</span>
                  </div>
                </div>
                <a href={channel.link} target="_blank" rel="noreferrer" className="bg-red-500 hover:bg-red-400 transition-all duration-100 text-center font-semibold uppercase p-2 block w-full rounded-sm text-white">
                  Subscribe
                </a>
              </>
            ) : (
              <div className="text-center text-sm text-slate-500">{channelError || 'YouTube channel information is unavailable.'}</div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function TabLoading() {
  return (
    <div className="absolute inset-x-0 top-0 z-10 bg-white/80 backdrop-blur-sm px-6 py-4 text-sm text-orange-600 flex items-center gap-3">
      <span className="h-5 w-5 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
      Loading section...
    </div>
  );
}

function NotesPanel({ state }: { state: LoadState<Note[]> }) {
  if (state.loading) return <PanelLoader label="Loading notes..." />;
  if (state.error) return <PanelError message={state.error} />;

  const notes = state.data ?? [];

  return (
    <section className="-mt-6">
      <div className="m-4 mt-6 overflow-x-auto">
        <table className="w-full border-collapse border border-slate-500 text-sm lg:text-base text-slate-700">
          <thead>
            <tr className="bg-slate-500 font-bold text-white">
              <td className="border border-slate-500 py-1 px-2">Serial&nbsp;No.</td>
              <td className="border border-slate-500 py-1 px-2">Title</td>
              <td className="border border-slate-500 py-1 px-2">Size</td>
              <td className="border border-slate-500 py-1 px-2">Download</td>
            </tr>
          </thead>
          <tbody>
            {notes.length > 0 ? (
              notes.map((note, index) => (
                <tr key={`${note.fileKey}-${index}`} className={`${index % 2 === 0 ? 'bg-slate-50' : 'bg-slate-200'} hover:bg-orange-300`}>
                  <td className="border border-slate-500 py-1 px-2">{index + 1}</td>
                  <td className="border border-slate-500 py-1 px-2">{note.name}</td>
                  <td className="border border-slate-500 py-1 px-2">{note.size}</td>
                  <td className="border border-slate-500 py-1 px-2">
                    <button
                      type="button"
                      onClick={() => {
                        void downloadNote(note.fileKey);
                      }}
                      aria-label={`Download ${note.name}`}
                      className="text-slate-700 hover:text-orange-600"
                    >
                      <FaDownload />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="border border-slate-500 py-8 px-2 text-center text-slate-500">No notes available for this class.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function CommentsPanel({ state }: { state: LoadState<CommentsData> }) {
  if (state.loading) return <PanelLoader label="Loading comments..." />;
  if (state.error) return <PanelError message={state.error} />;

  const commentsData = state.data;

  if (!commentsData) return <PanelLoader label="Preparing comments..." />;

  if (!commentsData.showComments) {
    return <PanelError message="Comments are currently hidden for this class." />;
  }

  return (
    <section className="-mt-6">
      <div className="max-w-4xl mx-auto p-4 md:p-6">
        {commentsData.allowComments && (
          <div className="mb-6 bg-orange-50 p-5 rounded-2xl border border-gray-100">
            <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2"><FaComment /> Join the discussion</h3>
            <textarea className="w-full h-24 rounded-xl border border-orange-100 bg-white p-3 text-sm outline-none focus:border-orange-400" placeholder="Write your comment..." />
            <button type="button" className="mt-3 bg-orange-500 hover:bg-orange-600 transition text-white font-semibold px-4 py-2 rounded-xl text-sm">
              Post Comment
            </button>
          </div>
        )}

        <div className="mb-4 text-sm text-slate-500">{commentsData.totalComments} comments</div>
        <div className="space-y-6">
          {commentsData.comments.length > 0 ? (
            commentsData.comments.map((comment, index) => (
              <div key={`${comment.commentOn}-${index}`} className="flex items-start space-x-4">
                <img src={comment.userDp} className="w-12 h-12 rounded-full object-cover border-2 border-orange-500" alt={comment.userName} />
                <div className="flex-1 bg-orange-50 p-5 rounded-2xl border border-gray-100">
                  <div className="flex justify-between items-center gap-4">
                    <h4 className="font-semibold text-gray-800">{comment.userName}</h4>
                    <span className="text-xs text-gray-400 whitespace-nowrap">{formatCommentTime(comment.commentOn)}</span>
                  </div>
                  <p className="text-gray-600 mt-2 text-sm leading-relaxed">{comment.commnt}</p>
                  <div className="flex items-center space-x-6 mt-4 text-sm text-gray-500">
                    <button type="button" className="hover:text-orange-600 transition inline-flex items-center gap-1">
                      <FaRegThumbsUp /> <span>{formatCount(comment.totalLikes)}</span>
                    </button>
                    <button type="button" className="hover:text-orange-600 transition inline-flex items-center gap-1"><FaRegComment /> Reply</button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-slate-500">No comments yet. Be the first to comment.</div>
          )}
        </div>
      </div>
    </section>
  );
}

function MobileClasses(props: { courseSlug: string; currentClassSlug: string; allClasses: CourseClassListItem[] }) {
  return (
    <section className="-mt-6 lg:hidden">
      <div className="overflow-y-auto p-4 pt-0">
        <ClassList {...props} />
      </div>
    </section>
  );
}

function ClassList({ courseSlug, currentClassSlug, allClasses, desktop = false }: { courseSlug: string; currentClassSlug: string; allClasses: CourseClassListItem[]; desktop?: boolean }) {
  return (
    <ol className="list-decimal list-inside no-scrollbar overflow-y-auto">
      {allClasses.map((classItem) => {
        const active = classItem.slug === currentClassSlug;
        return (
          <li
            key={classItem.slug}
            className={
              desktop
                ? `py-2 px-4 text-blue-600 ${active ? 'bg-blue-100' : 'hover:bg-blue-100'} transition-colors duration-300 cursor-pointer`
                : `py-2 px-4 border my-2 rounded-md text-blue-600 ${active ? 'bg-blue-100' : 'bg-slate-50 hover:bg-blue-100'} transition-colors duration-300 cursor-pointer`
            }
          >
            <Link href={courseClassPath(courseSlug, classItem.slug)}>{classItem.name}</Link>
          </li>
        );
      })}
    </ol>
  );
}

function PanelLoader({ label }: { label: string }) {
  return (
    <div className="p-8 space-y-4">
      <div className="flex items-center gap-3 text-orange-600 text-sm font-medium">
        <span className="h-5 w-5 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
        {label}
      </div>
      <div className="h-4 bg-slate-200 rounded animate-pulse" />
      <div className="h-4 bg-slate-200 rounded animate-pulse w-10/12" />
      <div className="h-4 bg-slate-200 rounded animate-pulse w-8/12" />
    </div>
  );
}

function PanelError({ message }: { message: string }) {
  return (
    <div className="max-w-4xl mx-auto px-4 my-6">
      <div className="p-5 rounded-2xl border border-red-200 bg-red-50 text-red-700 shadow-sm">
        <h4 className="font-semibold">Unable to load this section</h4>
        <p className="text-sm mt-1">{message}</p>
      </div>
    </div>
  );
}
