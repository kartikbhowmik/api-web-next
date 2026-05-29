import PyqEditorForm, { type PyqEditorKind } from "../../../PyqEditorForm";

type EditPyqEntityPageProps = {
  params: Promise<{ kind: string; id: string }>;
};

const validKinds: PyqEditorKind[] = ["set", "pyq", "category", "subject", "chapter"];

const demoValues: Record<PyqEditorKind, Record<string, Parameters<typeof PyqEditorForm>[0]["initialValues"]>> = {
  set: {
    "set-1": { name: "SSC GD 2024", slug: "ssc-gd-2024", category_id: "66546f7f9a1a200000000701", total_questions: 620, total_bookmarks: 420, is_paid: true, price: 199, validity_in_month: 6, free_trialable: true, free_trial_days: 3, description: "SSC GD previous year question set with exam-wise practice.", status: "public" },
  },
  pyq: {
    "pyq-1": { question: "If 35% of a number is 140, what is the number?", slug: "percentage-basic-ssc-gd", options: "300\n350\n400\n450", answer: 3, level: "easy", pyq_set_id: "66546f7f9a1a200000000801", subject_id: "66546f7f9a1a200000000901", chapter_id: "66546f7f9a1a200000000902", total_bookmarks: 224, status: "public" },
  },
  category: {
    "category-1": { name: "SSC", slug: "ssc", total_sets: 14, total_questions: 2480, description: "Staff Selection Commission PYQ category.", status: "public" },
  },
  subject: {
    "subject-1": { name: "maths", slug: "maths", total_questions: 2180, status: "public" },
  },
  chapter: {
    "chapter-1": { name: "percentage", slug: "percentage", total_questions: 340, status: "public" },
  },
};

export default async function EditPyqEntityPage({ params }: EditPyqEntityPageProps) {
  const { kind, id } = await params;
  const safeKind = validKinds.includes(kind as PyqEditorKind) ? (kind as PyqEditorKind) : "set";

  return <PyqEditorForm kind={safeKind} mode="edit" entityId={id} initialValues={demoValues[safeKind][id]} />;
}
