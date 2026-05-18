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

  return (
    <div className="bg-gray-100">
      <div className="bg-white max-w-7xl mx-auto lg:rounded-3xl lg:my-10 lg:shadow-lg lg:border-t-8 lg:border-t-purple-800 px-6 py-8 flex flex-col lg:flex-row gap-4">
        <div className="lg:hidden">
          <div className="bg-green-300 py-1 text-center rounded-md">
            <p>Claim your free trial now</p>
          </div>
          <div className="bg-red-300 py-1 text-center rounded-md hidden">
            <p>Your validity Expired</p>
          </div>

          <div className="my-4 rounded-md overflow-hidden border border-black">
            <Image className="block" src={pyqInfo.thumbnail} alt="thumbnail" width={1200} height={675} unoptimized />
          </div>

          <div className="mb-4">
            <button id="demo-video-play-btn" className="bg-slate-600 hover:bg-orange-400 shadow-md transition-all duration-300 py-2 px-4 rounded text-white font-semibold text-sm block mx-auto"><i className="fas fa-video" /> Demo Video</button>
          </div>

          <div className="shadow-md fixed bottom-0 left-0 right-0 bg-slate-100 border-t-2 border-t-slate-300 px-4 py-2 flex items-center justify-between">
            <div className="text-slate-700">
              <del>{pyqInfo.crossPrice}</del><br />
              <span><i className="fa fa-inr" aria-hidden="true" /> <span className="text-2xl font-bold">{pyqInfo.price}</span> /month</span>
            </div>
            <button className="bg-orange-500 hover:bg-orange-400 transition-all duration-200 p-2 rounded-md text-white font-semibold">Claim Now</button>
          </div>
        </div>

        <div className="lg:basis-[70%] px-4">
          <div id="toast" className="fixed w-fit translate-y-10 opacity-0 pointer-events-none transition-all duration-500">
            <div className="flex items-center gap-3 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-2xl">
              <i className="fas fa-check-circle text-green-400 text-lg" />
              <span className="text-sm font-medium">Link copied successfully!</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-4">
              <a href="https://wa.me/?text=pyqsset1" target="_blank" rel="noopener noreferrer" className="group w-8 h-8 flex items-center justify-center rounded-full bg-green-200 hover:bg-green-500 transition-all duration-300 shadow-md"><i className="fab fa-whatsapp text-green-600 group-hover:text-white" /></a>
              <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" className="group w-8 h-8 flex items-center justify-center rounded-full bg-pink-200 hover:bg-pink-500 transition-all duration-300 shadow-md"><i className="fab fa-instagram text-pink-600 group-hover:text-white" /></a>
              <button className="group w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-800 transition-all duration-300 shadow-md"><i className="fas fa-link text-gray-600 group-hover:text-white" /></button>
            </div>
            <h1 className="text-lg text-slate-600 font-bold">{pyqInfo.metaData.title}</h1>
          </div>

          <p className="py-6 text-slate-800">{pyqInfo.metaData.description}</p>

          <div dangerouslySetInnerHTML={{ __html: pyqInfo.content }} />
        </div>

        <div className="hidden lg:block lg:basis-[30%] h-fit">
          <div className="aspect-video bg-gray-200 mb-6 border-2 border-black overflow-hidden rounded-md shadow-md">
            <iframe className="w-full h-full" src={demoVideoUrl} allowFullScreen title="Demo video" />
          </div>

          <div className="overflow-hidden shadow-md border-2 border-orange-400 rounded-md">
            <div className="bg-orange-400">
              <p className="text-white font-semibold p-2 text-center">Claim your {pyqInfo.trialDays} Days free trial now</p>
            </div>
            <div className="bg-red-200 hidden">
              <p className="text-red-900 font-semibold p-2 text-center">Your validity expired</p>
            </div>
            <div>
              <Image className="w-full" src={pyqInfo.thumbnail} alt="Thumbnail" width={1200} height={675} unoptimized />
            </div>
            <div className="text-slate-600 flex px-2 py-4 items-end justify-between border-t border-orange-300">
              <div>
                <del>{pyqInfo.crossPrice}</del><br />
                <span><i className="fa fa-inr" aria-hidden="true" /> <span className="text-2xl font-bold">{pyqInfo.price}</span> /month</span>
              </div>
              <div>
                <button className="bg-orange-500 hover:bg-orange-400 py-2 px-4 font-semibold rounded-sm text-white">Claim Now</button>
                <button className="bg-orange-500 hover:bg-orange-400 py-2 px-4 font-semibold rounded-sm text-white hidden">Buy Now</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
