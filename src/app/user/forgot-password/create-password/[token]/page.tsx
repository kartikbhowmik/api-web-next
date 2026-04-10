import type { Metadata } from "next";
import CreatePasswordForm from "@/components/forms/CreatePassForm";

export const metadata: Metadata = {
  title: "Create Password",
  description: "reset password page for competitive exams users.",
};

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function ForgotCreatePasswordPage({ params }: PageProps) {
  const { token } = await params;

  return <CreatePasswordForm token={token} flow="forgot-password" />;
}
