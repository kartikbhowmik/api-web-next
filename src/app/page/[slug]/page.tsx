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

const fallbackPolicyPages: Record<
  PolicySlug,
  {
    metaData: {
      title: string;
      description: string;
      slug: PolicySlug;
    };
    content: string;
  }
> = {
  'about-us': {
    metaData: {
      title: 'About Us',
      description: 'Learn more about Solved PYQs and our mission.',
      slug: 'about-us',
    },
    content:
      '<p>Solved PYQs helps students prepare smarter with curated previous-year questions, exam-focused learning material, and practical guidance.</p>',
  },
  'privacy-policy': {
    metaData: {
      title: 'Privacy Policy',
      description: 'How Solved PYQs collects, uses, and protects your data.',
      slug: 'privacy-policy',
    },
    content:
      '<p>We collect only the information required to provide our services, improve user experience, and maintain platform security.</p>',
  },
  'refund-policy': {
    metaData: {
      title: 'Refund Policy',
      description: 'Refund terms for purchases made on Solved PYQs.',
      slug: 'refund-policy',
    },
    content:
      '<p>Refund requests are reviewed according to purchase eligibility, usage status, and applicable terms shared at checkout.</p>',
  },
  disclaimer: {
    metaData: {
      title: 'Disclaimer',
      description: 'Important legal notice for Solved PYQs users.',
      slug: 'disclaimer',
    },
    content:
      '<p>All educational content is provided for learning support purposes. Users should verify critical details from official sources.</p>',
  },
};

const getPolicyPage = cache(async (slug: string) => {
  const typedSlug = slug as PolicySlug;

  if (!allowedPolicySlugs.has(typedSlug)) {
    notFound();
  }

  const { BASE_URL } = getEnv();

  let response: Response;

  try {
    response = await fetch(`${BASE_URL}/api/v1/policy-pages/${typedSlug}`, {
      cache: 'no-store',
    });
  } catch {
    return fallbackPolicyPages[typedSlug];
  }

  if (!response.ok) {
    return fallbackPolicyPages[typedSlug];
  }

  const payload = (await response.json()) as PolicyPageApiResponse;

  if (!payload.success || !payload.data) {
    return fallbackPolicyPages[typedSlug];
  }

  return payload.data;
});

export function generateStaticParams() {
  return Array.from(allowedPolicySlugs).map((slug) => ({ slug }));
}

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
