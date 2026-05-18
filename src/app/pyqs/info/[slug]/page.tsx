import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { z } from 'zod';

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

  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Failed to fetch PYQ info. Status: ${response.status}`);

  const data = pyqInfoResponseSchema.parse(await response.json());
  if (!data.success) throw new Error(data.message || 'Unable to fetch PYQ info.');

  return data.data;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!slugSchema.safeParse(slug).success) return { title: 'PYQ Info' };

  return {
    title: `PYQ Info - ${slug.replaceAll('-', ' ')}`,
    description: 'Detailed previous year question set information.',
  };
}

export default async function PyqSetInfoPage({ params }: PageProps) {
  const parsed = z.object({ slug: slugSchema }).safeParse(await params);
  if (!parsed.success) notFound();

  const { BASE_URL } = getEnv();
  const pyqInfo = await getPyqInfo(BASE_URL, parsed.data.slug);
  if (!pyqInfo) notFound();

  const demoVideoUrl = `https://www.youtube.com/embed/${encodeURIComponent(pyqInfo.demoVdo)}`;
  const shareMessage = encodeURIComponent(`Check this PYQ set: ${pyqInfo.metaData.title}`);

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="bg-white max-w-7xl mx-auto lg:rounded-3xl lg:my-10 lg:shadow-lg lg:border-t-8 lg:border-t-purple-800 px-6 py-8 flex flex-col lg:flex-row gap-4">
        <div className="lg:basis-[70%] px-0 lg:px-4">
          <div className="flex items-center gap-2 mb-4">
            <a
              href={`https://wa.me/?text=${shareMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group w-8 h-8 flex items-center justify-center rounded-full bg-green-200 hover:bg-green-500 transition-all duration-300 shadow-md"
            >
              <span className="text-green-600 group-hover:text-white text-sm font-bold">WA</span>
            </a>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="group w-8 h-8 flex items-center justify-center rounded-full bg-pink-200 hover:bg-pink-500 transition-all duration-300 shadow-md"
            >
              <span className="text-pink-600 group-hover:text-white text-sm font-bold">IG</span>
            </a>
          </div>

          <h1 className="text-lg text-slate-600 font-bold">{pyqInfo.metaData.title}</h1>
          <p className="py-6 text-slate-800">{pyqInfo.metaData.description}</p>

          <section className="w-full lg:w-2/3 border border-slate-500 rounded-sm overflow-hidden mb-8">
            <div className="bg-slate-500 font-bold text-white px-3 py-2">Set Details</div>
            <div className="bg-slate-50 px-3 py-2 border-t border-slate-400">Slug: {pyqInfo.metaData.slug}</div>
            <div className="bg-slate-200 px-3 py-2 border-t border-slate-400">
              Free Trial: {pyqInfo.freeTrialable ? `${pyqInfo.trialDays} days` : 'Not available'}
            </div>
            <div className="bg-slate-50 px-3 py-2 border-t border-slate-400">Current Price: ₹{pyqInfo.price}</div>
            <div className="bg-slate-200 px-3 py-2 border-t border-slate-400">Cross Price: ₹{pyqInfo.crossPrice}</div>
          </section>

          <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: pyqInfo.content }} />
        </div>

        <div className="hidden lg:block lg:basis-[30%] h-fit">
          <div className="aspect-video bg-gray-200 mb-6 border-2 border-black overflow-hidden rounded-md shadow-md">
            <iframe className="w-full h-full" src={demoVideoUrl} title="PYQ Demo Video" allowFullScreen />
          </div>

          <div className="overflow-hidden shadow-md border-2 border-orange-400 rounded-md">
            <div className={pyqInfo.freeTrialable ? 'bg-orange-400' : 'bg-red-200'}>
              <p className={pyqInfo.freeTrialable ? 'text-white font-semibold p-2 text-center' : 'text-red-900 font-semibold p-2 text-center'}>
                {pyqInfo.freeTrialable ? `Claim your ${pyqInfo.trialDays} Days free trial now` : 'Your validity expired'}
              </p>
            </div>
            <Image src={pyqInfo.thumbnail} alt={pyqInfo.metaData.title} width={1200} height={675} className="w-full" unoptimized />
            <div className="p-4 bg-white">
              <div className="text-slate-700 mb-3">
                <del>₹{pyqInfo.crossPrice}</del>
                <br />
                <span>
                  <span className="text-2xl font-bold">₹{pyqInfo.price}</span> /month
                </span>
              </div>
              <button className="w-full bg-orange-500 hover:bg-orange-400 transition-all duration-200 p-2 rounded-md text-white font-semibold">Claim Now</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
