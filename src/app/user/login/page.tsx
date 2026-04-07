import type { Metadata } from "next";
import { Suspense } from "react"; // 1. Import Suspense
import LoginForm from "@/components/forms/LoginForm";

export const metadata: Metadata = {
  title: "Login",
  description: "Login Page Meta Description Download and practice Previous Year Questions for competitive exams.",
};

export default function LoginPage() {
  return (
    <>
      {/* 2. Wrap LoginForm in Suspense */}
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
        </div>
      }>
        <LoginForm />
      </Suspense>
    </>
  );
}