export type HeroSection = {
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  demoLabel: string;
  demoVideoUrl: string;
};

export type WhyChooseFeature = {
  icon: string;
  title: string;
  description: string;
};

export type PYQSet = {
  id: number | string;
  title: string;
  icon: string;
  description: string;
  slug: string;
};

export type BlogPost = {
  id: number | string;
  date: string;
  category: string;
  title: string;
  excerpt: string;
  slug: string;
};

export type CourseItem = {
  id: number | string;
  title: string;
  category: string;
  categorySlug: string;
  thumbnail: string;
  classesCount: number;
  description: string;
  slug: string;
};

export type HomePageData = {
  hero: HeroSection;
  whyChooseUs: WhyChooseFeature[];
  pyqSets: PYQSet[];
  latestBlogs: BlogPost[];
  popularCourses: CourseItem[];
};
