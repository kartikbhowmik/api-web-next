import { headers } from "next/headers";
import Hero from "@/components/home/Hero";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import ExplorePYQSets from "@/components/home/PYQCards";
import LatestBlogs from "@/components/home/LatestBlogs";
import BookmarkedCourses from "@/components/home/BookmarkedCourses";
import type { HomePageData } from "@/components/home/types";

const fallbackData: HomePageData = {
  hero: {
    title: "Master Exams with Previous Year Questions",
    description:
      "Prepare smarter and boost your confidence with carefully curated previous year questions. Understand exam patterns, practice real questions, and improve your performance with structured learning designed for competitive exams.",
    ctaLabel: "Get Started",
    ctaHref: "/pyqs",
    demoLabel: "Demo",
    demoVideoUrl: "https://youtube.com",
  },
  whyChooseUs: [
    {
      icon: "📚",
      title: "Exam-wise PYQs",
      description:
        "Access previous year questions categorized exam-wise for focused and effective preparation.",
    },
    {
      icon: "🔍",
      title: "Filter Questions",
      description:
        "Quickly filter questions by subject, topic, year, or difficulty level.",
    },
    {
      icon: "🔖",
      title: "Bookmark PYQs",
      description:
        "Save important questions and revisit them anytime during your revision.",
    },
  ],
  pyqSets: [
    {
      id: 1,
      title: "SSC GD",
      icon: "📘",
      description:
        "Practice SSC GD previous year questions with exam-wise and topic-wise solutions.",
      slug: "ssc-gd",
    },
    {
      id: 2,
      title: "SSC MTS",
      icon: "📝",
      description:
        "Improve your speed and accuracy with solved SSC MTS PYQs from all years.",
      slug: "ssc-mts",
    },
    {
      id: 3,
      title: "SSC CHSL",
      icon: "🎓",
      description:
        "Master SSC CHSL with topic-wise and exam-wise PYQs along with video explanations.",
      slug: "ssc-chsl",
    },
  ],
  latestBlogs: [
    {
      id: 1,
      date: "12 Dec 2025",
      category: "SSC",
      title: "How to Use Previous Year Questions for SSC GD",
      excerpt:
        "Learn the smart way to analyze PYQs and boost your SSC GD exam score effectively.",
      slug: "ssc-gd-pyq-guide",
    },
    {
      id: 2,
      date: "10 Dec 2025",
      category: "Strategy",
      title: "SSC CHSL Preparation Strategy Using PYQs",
      excerpt:
        "Understand patterns, repeated questions, and time management tips for the upcoming exam.",
      slug: "ssc-chsl-strategy",
    },
    {
      id: 3,
      date: "08 Dec 2025",
      category: "English",
      title: "Mastering English Grammar via Previous Papers",
      excerpt:
        "The most repeated grammar rules found in the last 5 years of competitive exams.",
      slug: "english-grammar-pyqs",
    },
  ],
  popularCourses: [
    {
      id: 1,
      title: "SSC GD Complete Course",
      category: "SSC GD",
      categorySlug: "ssc-gd",
      thumbnail: "/assets/uploads/courses/course1.jpg",
      classesCount: 45,
      description:
        "Complete syllabus coverage with PYQs, practice sets, and expert explanations.",
      slug: "ssc-gd-complete-course",
    },
    {
      id: 2,
      title: "SSC MTS Target Batch",
      category: "SSC MTS",
      categorySlug: "ssc-mts",
      thumbnail: "/assets/uploads/courses/course2.jpg",
      classesCount: 38,
      description:
        "Strategic preparation focused on previous year patterns for maximum marks.",
      slug: "ssc-mts-target-batch",
    },
    {
      id: 3,
      title: "SSC CHSL Success Pack",
      category: "SSC CHSL",
      categorySlug: "ssc-chsl",
      thumbnail: "/assets/uploads/courses/course3.jpg",
      classesCount: 52,
      description:
        "In-depth video solutions and topic-wise mastery for Tier 1 and Tier 2.",
      slug: "ssc-chsl-success-pack",
    },
  ],
};

function normalizeHomeData(raw: unknown): HomePageData {
  if (!raw || typeof raw !== "object") {
    return fallbackData;
  }

  const payload = raw as Partial<HomePageData> & {
    pyqs?: Array<{
      id: number | string;
      icon: string;
      name?: string;
      title?: string;
      description: string;
      slug: string;
    }>;
    blogs?: Array<{
      id: number | string;
      date: string;
      category: string;
      title: string;
      excerpt: string;
      slug: string;
    }>;
    courses?: Array<{
      id: number | string;
      title: string;
      category: string;
      categorySlug?: string;
      cat_slug?: string;
      thumbnail: string;
      classesCount: number;
      description: string;
      slug: string;
    }>;
  };

  const pyqSetsFromApi =
    Array.isArray(payload.pyqSets) && payload.pyqSets.length > 0
      ? payload.pyqSets
      : Array.isArray(payload.pyqs) && payload.pyqs.length > 0
      ? payload.pyqs.map((item) => ({
          id: item.id,
          icon: item.icon,
          title: item.title ?? item.name ?? "",
          description: item.description,
          slug: item.slug,
        }))
      : null;

  const blogsFromApi =
    Array.isArray(payload.latestBlogs) && payload.latestBlogs.length > 0
      ? payload.latestBlogs
      : Array.isArray(payload.blogs) && payload.blogs.length > 0
      ? payload.blogs
      : null;

  const coursesFromApi =
    Array.isArray(payload.popularCourses) && payload.popularCourses.length > 0
      ? payload.popularCourses
      : Array.isArray(payload.courses) && payload.courses.length > 0
      ? payload.courses.map((item) => ({
          id: item.id,
          title: item.title,
          category: item.category,
          categorySlug: item.categorySlug ?? item.cat_slug ?? "",
          thumbnail: item.thumbnail,
          classesCount: item.classesCount,
          description: item.description,
          slug: item.slug,
        }))
      : null;

  return {
    hero: { ...fallbackData.hero, ...(payload.hero ?? {}) },
    whyChooseUs:
      Array.isArray(payload.whyChooseUs) && payload.whyChooseUs.length > 0
        ? payload.whyChooseUs
        : fallbackData.whyChooseUs,
    pyqSets: pyqSetsFromApi ?? fallbackData.pyqSets,
    latestBlogs: blogsFromApi ?? fallbackData.latestBlogs,
    popularCourses: coursesFromApi ?? fallbackData.popularCourses,
  };
}

async function getHomePageData(): Promise<HomePageData> {
  try {
    const headerList = await headers();
    const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
    const protocol = headerList.get("x-forwarded-proto") ?? "http";
    const baseUrl = host ? `${protocol}://${host}` : "http://localhost:3000";

    const response = await fetch(`${baseUrl}/api/v1/home`, {
      method: "GET",
      cache: "no-store",
    });

    if (!response.ok) {
      return fallbackData;
    }

    const json = (await response.json()) as {
      data?: unknown;
    };

    return normalizeHomeData(json.data);
  } catch {
    return fallbackData;
  }
}

export default async function Home() {
  const homeData = await getHomePageData();

  return (
    <>
      <Hero data={homeData.hero} />
      <WhyChooseUs features={homeData.whyChooseUs} />
      <ExplorePYQSets pyqSets={homeData.pyqSets} />
      <LatestBlogs blogs={homeData.latestBlogs} />
      <BookmarkedCourses courses={homeData.popularCourses} />
    </>
  );
}
