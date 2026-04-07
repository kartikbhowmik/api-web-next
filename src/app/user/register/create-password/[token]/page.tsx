import type { Metadata } from "next";
import CreatePasswordForm from "@/components/forms/CreatePassForm";

export const metadata: Metadata = {
  title: "Create Password", // This will display as "PYQs | Solved PYQs" in the browser tab
  description: "create pasword Page and practice Previous Year Questions for competitive exams.",
};

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function CreatePasswordPage({params}: PageProps) {
    // Unwrap the dynamic params
    const { token } = await params;

  return (
    <>
      <CreatePasswordForm token={token} />
    </>    
  );
}