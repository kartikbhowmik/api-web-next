import BlogEditorForm from "../../BlogEditorForm";

type EditBlogPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditBlogPage({ params }: EditBlogPageProps) {
  const { id } = await params;

  return <BlogEditorForm mode="edit" entityId={id} />;
}
