import type { Metadata } from "next";
import OtpVerificationForm from "@/components/forms/OTPVerifyForm";

export const metadata: Metadata = {
  title: "OTP Verification", // This will display as "PYQs | Solved PYQs" in the browser tab
  description: "otp verification Page and practice Previous Year Questions for competitive exams.",
};

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function OtpVerificationPage({params}: PageProps) {
    // Unwrap the dynamic params
    const { token } = await params;

  return (
    <>
      <OtpVerificationForm token={token} />
    </>    
  );
}