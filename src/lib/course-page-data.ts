import { z } from 'zod';

export type CourseClassListItem = {
  name: string;
  slug: string;
};

export type CourseClassDetail = {
  title: string;
  classVdo: string;
  ad: {
    link: string;
    img: string;
  };
  publishDate: string;
  body: string;
};

export type YouTubeChannelInfo = {
  logo: string;
  name: string;
  totalSubscribers: number;
  link: string;
};

const apiEnvelopeSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    message: z.string().optional(),
    data: dataSchema,
  });

const allClassesResponseSchema = apiEnvelopeSchema(
  z.array(
    z.object({
      name: z.string().min(1),
      slug: z.string().min(1),
    })
  )
);

const courseClassResponseSchema = apiEnvelopeSchema(
  z.object({
    title: z.string().min(1),
    classVdo: z.string().min(1),
    ad: z.object({
      link: z.string().url(),
      img: z.string().url(),
    }),
    publishDate: z.string().min(1),
    body: z.string(),
  })
);

const ytChannelResponseSchema = apiEnvelopeSchema(
  z.object({
    logo: z.string().url(),
    name: z.string().min(1),
    totalSubscribers: z.number().int().nonnegative(),
    link: z.string().url(),
  })
);

const blockedTagPattern = /<\/?(?:script|style|iframe|object|embed|form|input|button|textarea|select|option|link|meta|base)\b[^>]*>/gi;
const eventHandlerPattern = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const unsafeUrlPattern = /\s+(href|src)\s*=\s*(["'])\s*(?:javascript|data):[^"']*\2/gi;

export function sanitizeCourseHtml(html: string) {
  return html
    .replace(blockedTagPattern, '')
    .replace(eventHandlerPattern, '')
    .replace(unsafeUrlPattern, '');
}

export function normalizeClassSegment(segment?: string) {
  const requested = segment?.split(',')[0]?.trim();
  return requested && /^\d+$/.test(requested) ? requested : undefined;
}

async function fetchJson<T extends { success: boolean; message?: string }>(url: string, schema: z.ZodType<T>, fallbackMessage: string): Promise<T> {
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload && typeof payload === 'object' && 'message' in payload && typeof payload.message === 'string'
        ? payload.message
        : `${fallbackMessage}. Status: ${response.status}`;
    throw new Error(message);
  }

  const parsed = schema.parse(payload);

  if (!parsed.success) {
    throw new Error(parsed.message || fallbackMessage);
  }

  return parsed;
}

export async function getAllCourseClasses(baseUrl: string, courseSlug: string) {
  const response = await fetchJson(
    `${baseUrl}/api/v1/courses/allclasses/${courseSlug}`,
    allClassesResponseSchema,
    'Unable to fetch course classes'
  );

  return response.data;
}

export async function getCourseClass(baseUrl: string, courseSlug: string, classNumber: string) {
  const response = await fetchJson(
    `${baseUrl}/api/v1/courses/${courseSlug}/class/${classNumber}`,
    courseClassResponseSchema,
    'Unable to fetch course class'
  );

  return {
    ...response.data,
    body: sanitizeCourseHtml(response.data.body),
  };
}

export async function getYouTubeChannelInfo(baseUrl: string) {
  const response = await fetchJson(
    `${baseUrl}/api/v1/utilities/ytchannelinfo`,
    ytChannelResponseSchema,
    'Unable to fetch YouTube channel info'
  );

  return response.data;
}
