import CourseEditorForm, { type CourseEditorKind } from "../../../CourseEditorForm";

type EditCourseEntityPageProps = {
  params: Promise<{ kind: string; id: string }>;
};

const validKinds: CourseEditorKind[] = ["course", "class", "category"];

const demoValues: Record<CourseEditorKind, Record<string, Parameters<typeof CourseEditorForm>[0]["initialValues"]>> = {
  course: {
    "course-1": {
      name: "Complete Maths Foundation",
      slug: "complete-maths-foundation",
      thumbnail: "66546f7f9a1a200000000301",
      category: "66546f7f9a1a200000000101",
      total_classes: 42,
      description: "A complete foundation course for arithmetic and advanced maths topics.",
      meta_description: "Complete maths foundation course for competitive exam preparation.",
      status: "public",
    },
  },
  class: {
    "class-1": {
      title: "Number System Basics",
      slug: "number-system-basics",
      video: "66546f7f9a1a200000000401",
      content: "<p>Understand divisibility, factors, multiples, and remainders with exam-oriented examples.</p>",
      notes: "66546f7f9a1a200000000501,66546f7f9a1a200000000502",
      course_id: "66546f7f9a1a200000000201",
      ad: "66546f7f9a1a200000000601",
      total_bookmarks: 143,
      total_comments: 26,
      allow_comments: true,
      show_comments: true,
      status: "public",
    },
  },
  category: {
    "category-1": {
      name: "Maths",
      slug: "maths",
      total_courses: 8,
      total_classes: 132,
      status: "public",
    },
  },
};

export default async function EditCourseEntityPage({ params }: EditCourseEntityPageProps) {
  const { kind, id } = await params;
  const safeKind = validKinds.includes(kind as CourseEditorKind) ? (kind as CourseEditorKind) : "course";

  return <CourseEditorForm kind={safeKind} mode="edit" entityId={id} initialValues={demoValues[safeKind][id]} />;
}
