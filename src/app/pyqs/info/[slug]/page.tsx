import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { z } from 'zod';

import { getEnv } from '@/lib/env';
import PyqInfoInteractive from './PyqInfoInteractive';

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

  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Failed to fetch PYQ info. Status: ${response.status}`);

  const data = pyqInfoResponseSchema.parse(await response.json());
  if (!data.success) throw new Error(data.message || 'Unable to fetch PYQ info.');

  return data.data;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const parsed = z.object({ slug: slugSchema }).safeParse(await params);
  if (!parsed.success) return { title: 'PYQ Info' };

  const { BASE_URL } = getEnv();

  try {
    const pyqInfo = await getPyqInfo(BASE_URL, parsed.data.slug);
    if (!pyqInfo) return { title: 'PYQ Info' };

    return {
      title: pyqInfo.metaData.title,
      description: pyqInfo.metaData.description,
    };
  } catch {
    return {
      title: `PYQ Info - ${parsed.data.slug.replaceAll('-', ' ')}`,
      description: 'Detailed previous year question set information.',
    };
  }
}

export default async function PyqSetInfoPage({ params }: PageProps) {
  const parsed = z.object({ slug: slugSchema }).safeParse(await params);
  if (!parsed.success) notFound();

  const { BASE_URL } = getEnv();
  const pyqInfo = await getPyqInfo(BASE_URL, parsed.data.slug);
  if (!pyqInfo) notFound();

  if (!pyqInfo) {
    return (
      <div className="bg-gray-100 min-h-[50vh] flex items-center justify-center px-6 py-16">
        <div className="max-w-xl w-full bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-800">PYQ set info data not found</h1>
          <p className="mt-3 text-gray-600">The requested PYQ set information is currently unavailable.</p>
        </div>
      </div>
    );
  }

  return <PyqInfoInteractive pyqInfo={pyqInfo} />;
}
