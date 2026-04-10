import type { Metadata } from "next";
import CreatePasswordForm from "@/components/forms/CreatePassForm";

export const metadata: Metadata = {
  title: "Create Password",
  description: "create pasword Page and practice Previous Year Questions for competitive exams.",
};

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function CreatePasswordPage({ params }: PageProps) {
  const { token } = await params;

  return <CreatePasswordForm token={token} flow="register" />;
}
