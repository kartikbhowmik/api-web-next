export type HomePyq = {
  id: number;
  icon: string;
  name: string;
  description: string;
  slug: string;
};

export type HomeBlog = {
  id: number;
  date: string;
  category: string;
  cat_slug: string;
  title: string;
  excerpt: string;
  slug: string;
};

export type HomeCourse = {
  id: number;
  title: string;
  category: string;
  categorySlug: string;
  classesCount: number;
  description: string;
  thumbnail: string;
  slug: string;
};

export type HomePayload = {
  pyqs: HomePyq[];
  blogs: HomeBlog[];
  courses: HomeCourse[];
};
