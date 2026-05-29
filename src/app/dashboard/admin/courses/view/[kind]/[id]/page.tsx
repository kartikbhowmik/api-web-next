import Link from "next/link";
import { FaArrowLeft, FaBookOpen, FaFolder, FaGraduationCap, FaRegEdit } from "react-icons/fa";
import type { CourseEditorKind } from "../../../CourseEditorForm";

type ViewCourseEntityPageProps = {
  params: Promise<{ kind: string; id: string }>;
};

const validKinds: CourseEditorKind[] = ["course", "class", "category"];

const labels: Record<CourseEditorKind, { title: string; icon: React.ReactNode; backTab: string }> = {
  course: { title: "Course", icon: <FaGraduationCap />, backTab: "" },
  class: { title: "Class", icon: <FaBookOpen />, backTab: "?tab=classes" },
  category: { title: "Category", icon: <FaFolder />, backTab: "?tab=categories" },
};

const details: Record<CourseEditorKind, Record<string, Record<string, string | number | boolean>>> = {
  course: {
    "course-1": {
      Name: "Complete Maths Foundation",
      Slug: "complete-maths-foundation",
      Category: "Maths",
      "Total Classes": 42,
      Status: "public",
      Description: "A complete foundation course for arithmetic and advanced maths topics.",
      "Meta Description": "Complete maths foundation course for competitive exam preparation.",
    },
  },
  class: {
    "class-1": {
      Title: "Number System Basics",
      Slug: "number-system-basics",
      Course: "Complete Maths Foundation",
      Bookmarks: 143,
      Comments: 26,
      "Allow Comments": true,
      "Show Comments": true,
      Status: "public",
    },
  },
  category: {
    "category-1": {
      Name: "Maths",
      Slug: "maths",
      "Total Courses": 8,
      "Total Classes": 132,
      Status: "public",
    },
  },
};

function humanizeId(id: string) {
  return id
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function ViewCourseEntityPage({ params }: ViewCourseEntityPageProps) {
  const { kind, id } = await params;
  const safeKind = validKinds.includes(kind as CourseEditorKind) ? (kind as CourseEditorKind) : "course";
  const meta = labels[safeKind];
  const fallbackName = humanizeId(id);
  const entityDetails = details[safeKind][id] ?? {
    Name: fallbackName,
    Slug: id,
    Status: "draft",
    Note: "This is a basic detail page scaffold. Connect it to the API when the backend endpoint is ready.",
  };

  return (
    <section className="space-y-5 p-2 sm:p-4">
      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link href={`/dashboard/admin/courses${meta.backTab}`} className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600">
            <FaArrowLeft /> Back to courses
          </Link>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-blue-50 text-blue-600">{meta.icon}</span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">{meta.title} Details</p>
              <h1 className="text-2xl font-bold text-gray-950">{String(entityDetails.Name ?? entityDetails.Title ?? fallbackName)}</h1>
            </div>
          </div>
        </div>
        <Link href={`/dashboard/admin/courses/edit/${safeKind}/${id}`} className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 sm:w-auto">
          <FaRegEdit /> Edit {meta.title}
        </Link>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2 xl:grid-cols-3">
          {Object.entries(entityDetails).map(([label, value]) => (
            <div key={label} className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase text-gray-500">{label}</p>
              <p className="mt-2 break-words font-medium text-gray-950">{typeof value === "boolean" ? (value ? "Yes" : "No") : value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
