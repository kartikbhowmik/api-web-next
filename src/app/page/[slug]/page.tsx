import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getEnv } from '@/lib/env';

type PolicySlug = 'about-us' | 'privacy-policy' | 'refund-policy' | 'disclaimer';

type PolicyPageApiResponse = {
  success: boolean;
  message: string;
  data?: {
    metaData?: {
      title?: string;
      description?: string;
      slug?: string;
    };
    content?: string;
  };
};

const allowedPolicySlugs = new Set<PolicySlug>([
  'about-us',
  'privacy-policy',
  'refund-policy',
  'disclaimer',
]);

const getPolicyPage = cache(async (slug: string) => {
  if (!allowedPolicySlugs.has(slug as PolicySlug)) {
    notFound();
  }

  const { BASE_URL } = getEnv();
  const response = await fetch(`${BASE_URL}/api/v1/policy-pages/${slug}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    notFound();
  }

  const payload = (await response.json()) as PolicyPageApiResponse;

  if (!payload.success || !payload.data) {
    notFound();
  }

  return payload.data;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const policyPage = await getPolicyPage(slug);

  return {
    title: policyPage.metaData?.title ?? 'Policy Page',
    description: policyPage.metaData?.description ?? 'Policy page details',
  };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policyPage = await getPolicyPage(slug);

  return (
    <section className="mx-auto min-h-[70vh] w-full max-w-4xl px-4 py-12">
      <h1 className="mb-6 text-4xl font-bold text-gray-800">
        {policyPage.metaData?.title ?? slug}
      </h1>
      <div
        className="prose max-w-none text-gray-700"
        dangerouslySetInnerHTML={{ __html: policyPage.content ?? '' }}
      />
    </section>
  );
}
