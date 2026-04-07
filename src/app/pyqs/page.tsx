import PYQsPageData from "@/components/pyqs/pyqsPageData";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PYQs",
  description: "Download and practice Previous Year Questions for competitive exams.",
};

interface PageProps {
  searchParams: Promise<{ category?: string; page?: string }>;
}

export default async function PyqsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  
  // Provide defaults if the URL is just "/pyqs"
  const category = params.category || "All";
  const page = parseInt(params.page || "1", 10);

  return (
    <PYQsPageData selectedCategory={category} currentPage={page} />
  );
}