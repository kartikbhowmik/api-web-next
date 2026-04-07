import type { Metadata } from "next";
import BlogsPageData from "@/components/blogs/BlogsPageData";

export const metadata: Metadata = {
  title: "Blogs",
  description: "Read the latest educational blogs, recruitments, and exam tips.",
};

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; page?: string }>;
}) {
  const params = await searchParams;
  
  // Extract URL params or set defaults
  const currentCategory = params.cat || "All";
  const currentPage = parseInt(params.page || "1", 10);

  return (
    <main className="min-h-screen bg-gray-50">
      <BlogsPageData category={currentCategory} page={currentPage} />
    </main>
  );
}