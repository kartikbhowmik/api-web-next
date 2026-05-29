import CourseEditorForm, { type CourseEditorKind } from "../../CourseEditorForm";

type CreateCourseEntityPageProps = {
  params: Promise<{ kind: string }>;
};

const validKinds: CourseEditorKind[] = ["course", "class", "category"];

export default async function CreateCourseEntityPage({ params }: CreateCourseEntityPageProps) {
  const { kind } = await params;
  const safeKind = validKinds.includes(kind as CourseEditorKind) ? (kind as CourseEditorKind) : "course";

  return <CourseEditorForm kind={safeKind} mode="create" />;
}
