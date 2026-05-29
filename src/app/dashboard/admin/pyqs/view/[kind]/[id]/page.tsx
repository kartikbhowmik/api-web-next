import Link from "next/link";
import { FaArrowLeft, FaBook, FaBoxes, FaFolder, FaListOl, FaQuestionCircle, FaRegEdit } from "react-icons/fa";
import type { PyqEditorKind } from "../../../PyqEditorForm";

type ViewPyqEntityPageProps = {
  params: Promise<{ kind: string; id: string }>;
};

const validKinds: PyqEditorKind[] = ["set", "pyq", "category", "subject", "chapter"];

const labels: Record<PyqEditorKind, { title: string; icon: React.ReactNode; backTab: string }> = {
  set: { title: "PYQ Set", icon: <FaBoxes />, backTab: "" },
  pyq: { title: "PYQ", icon: <FaQuestionCircle />, backTab: "?tab=pyqs" },
  category: { title: "Category", icon: <FaFolder />, backTab: "?tab=categories" },
  subject: { title: "Subject", icon: <FaBook />, backTab: "?tab=subjects" },
  chapter: { title: "Chapter", icon: <FaListOl />, backTab: "?tab=chapters" },
};

const details: Record<PyqEditorKind, Record<string, Record<string, string | number | boolean>>> = {
  set: {
    "set-1": { Name: "SSC GD 2024", Slug: "ssc-gd-2024", Category: "SSC", "Total Questions": 620, "Free Users": 1290, "Paid Users": 340, "Is Paid": true, Price: 199, "Validity Months": 6, Status: "public" },
  },
  pyq: {
    "pyq-1": { Question: "If 35% of a number is 140, what is the number?", Slug: "percentage-basic-ssc-gd", Set: "ssc-gd", Subject: "maths", Chapter: "percentage", Answer: 3, Level: "easy", Bookmarks: 224, Status: "public" },
  },
  category: {
    "category-1": { Name: "SSC", Slug: "ssc", "Total Sets": 14, "Total Questions": 2480, Status: "public" },
  },
  subject: {
    "subject-1": { Name: "maths", Slug: "maths", "Total Questions": 2180, Status: "public" },
  },
  chapter: {
    "chapter-1": { Name: "percentage", Slug: "percentage", "Total Questions": 340, Status: "public" },
  },
};

function humanizeId(id: string) {
  return id.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function ViewPyqEntityPage({ params }: ViewPyqEntityPageProps) {
  const { kind, id } = await params;
  const safeKind = validKinds.includes(kind as PyqEditorKind) ? (kind as PyqEditorKind) : "set";
  const meta = labels[safeKind];
  const fallbackName = humanizeId(id);
  const entityDetails = details[safeKind][id] ?? { Name: fallbackName, Slug: id, Status: "draft", Note: "This detail scaffold is ready to connect to the PYQ API endpoint." };

  return (
    <section className="space-y-5 p-2 sm:p-4">
      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link href={`/dashboard/admin/pyqs${meta.backTab}`} className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600"><FaArrowLeft /> Back to PYQs</Link>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-blue-50 text-blue-600">{meta.icon}</span>
            <div><p className="text-xs font-semibold uppercase tracking-wide text-blue-600">{meta.title} Details</p><h1 className="text-2xl font-bold text-gray-950">{String(entityDetails.Name ?? entityDetails.Question ?? fallbackName)}</h1></div>
          </div>
        </div>
        <Link href={`/dashboard/admin/pyqs/edit/${safeKind}/${id}`} className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 sm:w-auto"><FaRegEdit /> Edit {meta.title}</Link>
      </div>
      <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2 xl:grid-cols-3">
          {Object.entries(entityDetails).map(([label, value]) => <div key={label} className="rounded-lg border border-gray-100 bg-gray-50 p-4"><p className="text-xs font-semibold uppercase text-gray-500">{label}</p><p className="mt-2 break-words font-medium text-gray-950">{typeof value === "boolean" ? (value ? "Yes" : "No") : value}</p></div>)}
        </div>
      </div>
    </section>
  );
}
