import PyqEditorForm, { type PyqEditorKind } from "../../PyqEditorForm";

type CreatePyqEntityPageProps = {
  params: Promise<{ kind: string }>;
};

const validKinds: PyqEditorKind[] = ["set", "pyq", "category", "subject", "chapter"];

export default async function CreatePyqEntityPage({ params }: CreatePyqEntityPageProps) {
  const { kind } = await params;
  const safeKind = validKinds.includes(kind as PyqEditorKind) ? (kind as PyqEditorKind) : "set";

  return <PyqEditorForm kind={safeKind} mode="create" />;
}
