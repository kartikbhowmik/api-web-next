import BookmarkedCourses from '@/components/home/BookmarkedCourses';
import Hero from '@/components/home/Hero';
import LatestBlogs from '@/components/home/LatestBlogs';
import ExplorePYQSets from '@/components/home/PYQCards';
import WhyChooseUs from '@/components/home/WhyChooseUs';
import { getEnv } from '@/lib/env';
import type { HomePayload } from '@/lib/home-types';

async function getHomePageData(): Promise<HomePayload> {
  const { BASE_URL } = getEnv();
  const response = await fetch(`${BASE_URL}/api/v1/home`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch home API. Status: ${response.status}`);
  }

  const responseData = (await response.json()) as {
    success?: boolean;
    data?: HomePayload;
  };

  if (!responseData.success || !responseData.data) {
    throw new Error('Home API returned an invalid response payload.');
  }

  return responseData.data;
}

export default async function Home() {
  const homeData = await getHomePageData();

  return (
    <>
      <Hero />
      <WhyChooseUs />
      <ExplorePYQSets data={homeData.pyqs} />
      <LatestBlogs data={homeData.blogs} />
      <BookmarkedCourses data={homeData.courses} />
    </>
  );
}
