import type { Metadata } from "next";
import RegistrationForm from "@/components/forms/RegisterForm";

export const metadata: Metadata = {
  title: "Register", // This will display as "PYQs | Solved PYQs" in the browser tab
  description: "Register Page and practice Previous Year Questions for competitive exams.",
};

export default function RegisterPage() {
  return (
    <>
      <RegistrationForm />
    </>    
  );
}