import CourseEditorForm, { type CourseEditorKind } from "../../../CourseEditorForm";

type EditCourseEntityPageProps = {
  params: Promise<{ kind: string; id: string }>;
};

const validKinds: CourseEditorKind[] = ["course", "class", "category"];

const endpoints: Record<CourseEditorKind, string> = {
  course: "courses",
  class: "classes",
  category: "course-categories",
};

async function getInitialValues(kind: CourseEditorKind, id: string) {
  try {
    const { headers } = await import("next/headers");
    const headerList = await headers();
    const host = headerList.get("host") ?? "localhost:3000";
    const protocol = headerList.get("x-forwarded-proto") ?? "http";
    const cookie = headerList.get("cookie") ?? "";
    const response = await fetch(`${protocol}://${host}/api/v1/admin/${endpoints[kind]}/${id}`, {
      cache: "no-store",
      headers: { cookie },
    });
    const payload = await response.json().catch(() => ({}));
    return response.ok && payload?.data ? payload.data : undefined;
  } catch {
    return undefined;
  }
}

export default async function EditCourseEntityPage({ params }: EditCourseEntityPageProps) {
  const { kind, id } = await params;
  const safeKind = validKinds.includes(kind as CourseEditorKind) ? (kind as CourseEditorKind) : "course";

  return <CourseEditorForm kind={safeKind} mode="edit" entityId={id} initialValues={await getInitialValues(safeKind, id)} />;
}
