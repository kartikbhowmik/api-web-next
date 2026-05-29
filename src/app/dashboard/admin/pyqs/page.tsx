import { Suspense } from "react";
import PyqsAdminClient, { type PyqAdminTab } from "./PyqsAdminClient";

type PyqsAdminPageProps = {
  searchParams: Promise<{ tab?: string }>;
};

const tabs: PyqAdminTab[] = ["sets", "pyqs", "categories", "subjects", "chapters"];

export default async function PyqsAdminPage({ searchParams }: PyqsAdminPageProps) {
  const params = await searchParams;
  const initialTab = tabs.includes(params.tab as PyqAdminTab) ? (params.tab as PyqAdminTab) : "sets";

  return (
    <Suspense fallback={<div className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-500 shadow-sm">Loading PYQ dashboard...</div>}>
      <PyqsAdminClient initialTab={initialTab} />
    </Suspense>
  );
}
