import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import Image from 'next/image';

import { getEnv } from '@/lib/env';

const slugSchema = z.string().trim().min(1).max(160).regex(/^[a-z0-9-]+$/);

const pyqInfoResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    metaData: z.object({
      title: z.string().min(1),
      slug: slugSchema,
      description: z.string().min(1),
    }),
    thumbnail: z.string().url(),
    demoVdo: z.string().min(1),
    freeTrialable: z.boolean(),
    trialDays: z.number().int().min(0),
    crossPrice: z.number().nonnegative(),
    price: z.number().nonnegative(),
    content: z.string().min(1),
  }),
});

type PageProps = { params: Promise<{ slug: string }> };

async function getPyqInfo(baseUrl: string, slug: string) {
  const response = await fetch(`${baseUrl}/api/v1/pyqs/info/${encodeURIComponent(slug)}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch PYQ info. Status: ${response.status}`);
  }

  const data = pyqInfoResponseSchema.parse(await response.json());
  if (!data.success) {
    throw new Error(data.message || 'Unable to fetch PYQ info.');
  }

  return data.data;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  if (!slugSchema.safeParse(slug).success) {
    return { title: 'PYQ Info' };
  }

  return {
    title: `PYQ Info - ${slug.replaceAll('-', ' ')}`,
    description: 'Detailed previous year question set information.',
  };
}

export default async function PyqSetInfoPage({ params }: PageProps) {
  const parsed = z.object({ slug: slugSchema }).safeParse(await params);

  if (!parsed.success) {
    notFound();
  }

  const { BASE_URL } = getEnv();
  const pyqInfo = await getPyqInfo(BASE_URL, parsed.data.slug);

  if (!pyqInfo) {
    notFound();
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm bg-white">
          <Image src={pyqInfo.thumbnail} alt={pyqInfo.metaData.title} width={1200} height={675} className="w-full h-full object-cover" unoptimized />
        </div>

        <div>
          <h1 className="text-3xl font-bold text-gray-900">{pyqInfo.metaData.title}</h1>
          <p className="mt-3 text-gray-600">{pyqInfo.metaData.description}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-sm font-medium">Slug: {pyqInfo.metaData.slug}</span>
            {pyqInfo.freeTrialable && (
              <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
                Free trial: {pyqInfo.trialDays} days
              </span>
            )}
          </div>

          <div className="mt-6 flex items-end gap-4">
            <div className="text-3xl font-bold text-orange-600">₹{pyqInfo.price}</div>
            <div className="text-lg text-gray-500 line-through">₹{pyqInfo.crossPrice}</div>
          </div>

          <a
            href={`https://www.youtube.com/watch?v=${encodeURIComponent(pyqInfo.demoVdo)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-6 px-6 py-3 rounded-lg bg-orange-500 text-white font-semibold hover:bg-orange-600 transition"
          >
            Watch Demo Video
          </a>
        </div>
      </div>

      <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">What you get</h2>
        <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: pyqInfo.content }} />
      </section>
    </div>
  );
}
