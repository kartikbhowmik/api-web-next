import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register", // This will display as "PYQs | Solved PYQs" in the browser tab
  description: "Register Page and practice Previous Year Questions for competitive exams.",
};

export default function RegisterPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh]">
      <h1 className="text-4xl font-bold text-gray-800">
        Register Page
      </h1>
      <p className="text-gray-600 mt-4">
        Registration Form will be appeared here.
      </p>
    </div>
  );
}