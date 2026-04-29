import type { Metadata } from "next";
import ContactUsForm from "@/components/forms/ContactUsForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Reach out to Solved PYQs for support, feedback, and collaboration opportunities.",
};

export default function ContactUsPage() {
  return (
    <main className="min-h-[70vh] bg-gray-100 py-6 lg:py-10">
      <ContactUsForm />
    </main>
  );
}
