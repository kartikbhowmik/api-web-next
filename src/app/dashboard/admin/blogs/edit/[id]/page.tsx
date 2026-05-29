import BlogEditorForm from "../../BlogEditorForm";

type EditBlogPageProps = {
  params: Promise<{ id: string }>;
};

const demoBlogs: Record<string, Parameters<typeof BlogEditorForm>[0]["initialValues"]> = {
  b1: {
    title: "RRB NTPC 2026 Preparation Strategy",
    slug: "rrb-ntpc-2026-preparation-strategy",
    description: "A practical preparation plan for RRB NTPC aspirants.",
    meta_description: "RRB NTPC 2026 preparation strategy, study plan, and exam tips.",
    author: "66546f7f9a1a200000000001",
    category: "66546f7f9a1a200000000101",
    tags: "66546f7f9a1a200000000201,66546f7f9a1a200000000202",
    content_navigator: "Overview, Exam Pattern, Study Plan, Practice",
    content: "<p>Build a weekly revision cycle, solve previous year questions, and keep mock analysis simple.</p>",
    status: "public",
  },
  b2: {
    title: "SSC MTS Admit Card Region-wise Download",
    slug: "ssc-mts-admit-card-region-wise-download",
    description: "Region-wise links and checks for SSC MTS admit cards.",
    meta_description: "Download SSC MTS admit card region-wise with important instructions.",
    author: "66546f7f9a1a200000000001",
    category: "66546f7f9a1a200000000102",
    tags: "66546f7f9a1a200000000203",
    content_navigator: "Download Links, Details to Check, Exam Day Notes",
    content: "<p>Use the official regional portal and verify your name, roll number, exam city, and reporting time.</p>",
    status: "public",
  },
};

export default async function EditBlogPage({ params }: EditBlogPageProps) {
  const { id } = await params;

  return <BlogEditorForm mode="edit" entityId={id} initialValues={demoBlogs[id]} />;
}
