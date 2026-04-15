import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import {
  HOME_CACHE_KEYS,
  getHomeAllCache,
  getHomeSectionCache,
  setHomeAllCache,
  setHomeSectionCache,
} from "@/lib/home-cache";
import HomePyq from "@/models/HomePyq";
import HomeBlog from "@/models/HomeBlog";
import HomeCourse from "@/models/HomeCourse";
import type { Model } from "mongoose";

const HOME_SECTIONS = {
  pyqs: {
    cacheKey: HOME_CACHE_KEYS.pyqs,
    model: HomePyq,
  },
  blogs: {
    cacheKey: HOME_CACHE_KEYS.blogs,
    model: HomeBlog,
  },
  courses: {
    cacheKey: HOME_CACHE_KEYS.courses,
    model: HomeCourse,
  },
} as const;

type HomeResponseData = {
  pyqs: unknown[];
  blogs: unknown[];
  courses: unknown[];
};

async function getSectionData<T>(cacheKey: string, model: Model<T>): Promise<T[]> {
  const fromCache = await getHomeSectionCache(cacheKey);

  if (fromCache) {
    return fromCache;
  }

  const records = await model
    .find({ is_active: true })
    .sort({ order: 1, createdAt: -1 })
    .lean();

  await setHomeSectionCache(cacheKey, records);
  return records;
}

async function buildHomeData(): Promise<HomeResponseData> {
  await connectToDatabase();

  const [pyqs, blogs, courses] = await Promise.all([
    getSectionData(HOME_SECTIONS.pyqs.cacheKey, HOME_SECTIONS.pyqs.model),
    getSectionData(HOME_SECTIONS.blogs.cacheKey, HOME_SECTIONS.blogs.model),
    getSectionData(HOME_SECTIONS.courses.cacheKey, HOME_SECTIONS.courses.model),
  ]);

  return { pyqs, blogs, courses };
}

export async function GET() {
  try {
    const allFromCache = await getHomeAllCache();

    if (allFromCache) {
      return NextResponse.json(
        {
          success: true,
          message: "Home data fetched from cache",
          data: allFromCache,
        },
        { status: 200 },
      );
    }

    const homeData = await buildHomeData();
    await setHomeAllCache(homeData);

    return NextResponse.json(
      {
        success: true,
        message: "Home data fetched successfully",
        data: homeData,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[GET /api/v1/home] failed", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch home data",
      },
      { status: 500 },
    );
  }
}
