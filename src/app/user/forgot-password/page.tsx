import type { Metadata } from "next";
import ForgotPassForm from "@/components/forms/ForgotPassForm";

export const metadata: Metadata = {
  title: "Forgot Password", // This will display as "PYQs | Solved PYQs" in the browser tab
  description: "Forgot pass Page Meta Description Download and practice Previous Year Questions for competitive exams.",
};

export default function CoursesPage() {
  return (
    <>
      <ForgotPassForm />
    </>
  );
}