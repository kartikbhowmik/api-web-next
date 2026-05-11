import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us", // This will display as "PYQs | Solved PYQs" in the browser tab
  description: "Contact Us Page and practice Previous Year Questions for competitive exams.",
};

export default function ContactUsPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh]">
      <h1 className="text-4xl font-bold text-gray-800">
        Contact Us Page
      </h1>
      <p className="text-gray-600 mt-4">
        Contact Form will be appeared here.
      </p>
    </div>
  );
}