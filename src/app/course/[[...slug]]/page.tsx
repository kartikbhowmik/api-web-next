import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { z } from 'zod';

import CourseStudyPage from '@/components/courses/CourseStudyPage';
import {
  getAllCourseClasses,
  getCourseClass,
  getYouTubeChannelInfo,
  normalizeClassSegment,
} from '@/lib/course-page-data';
import { getEnv } from '@/lib/env';

const courseSlugSchema = z.string().trim().min(1).max(160).regex(/^[a-z0-9-]+$/);

type CoursePageProps = {
  params: Promise<{ slug?: string[] }>;
};

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof z.ZodError) {
    return 'The requested course URL is invalid.';
  }

  return error instanceof Error ? error.message : fallback;
}

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { slug } = await params;
  const courseSlug = slug?.[0];

  if (!courseSlug || !courseSlugSchema.safeParse(courseSlug).success) {
    return {
      title: 'Course',
    };
  }

  return {
    title: `Course - ${courseSlug.replaceAll('-', ' ')}`,
    description: 'Watch classes, download notes, and read comments for this course.',
  };
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { slug } = await params;
  const requestedCourseSlug = slug?.[0];

  if (!requestedCourseSlug) {
    notFound();
  }

  const courseSlug = courseSlugSchema.parse(requestedCourseSlug);
  const { BASE_URL } = getEnv();

  try {
    const allClasses = await getAllCourseClasses(BASE_URL, courseSlug);
    const requestedClassSlug = normalizeClassSegment(slug?.[1]) ?? allClasses[0]?.slug ?? '1';
    const selectedClass = allClasses.some((item) => item.slug === requestedClassSlug)
      ? requestedClassSlug
      : allClasses[0]?.slug ?? requestedClassSlug;

    const [currentClass, channelResult] = await Promise.all([
      getCourseClass(BASE_URL, courseSlug, selectedClass),
      getYouTubeChannelInfo(BASE_URL)
        .then((channel) => ({ channel, channelError: null }))
        .catch((error: unknown) => ({ channel: null, channelError: getErrorMessage(error, 'Unable to fetch YouTube channel info.') })),
    ]);

    return (
      <CourseStudyPage
        courseSlug={courseSlug}
        currentClassSlug={selectedClass}
        currentClass={currentClass}
        allClasses={allClasses}
        channel={channelResult.channel}
        channelError={channelResult.channelError}
      />
    );
  } catch (error) {
    const message = getErrorMessage(error, 'Unable to load course page.');

    return (
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700 shadow-sm">
          <h1 className="text-2xl font-semibold">Unable to load course</h1>
          <p className="mt-2 text-sm">{message}</p>
        </div>
      </div>
    );
  }
}
