import type { Metadata } from "next";
import OtpVerificationForm from "@/components/forms/OTPVerifyForm";

export const metadata: Metadata = {
  title: "OTP Verification",
  description: "otp verification Page and practice Previous Year Questions for competitive exams.",
};

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function OtpVerificationPage({ params }: PageProps) {
  const { token } = await params;

  return <OtpVerificationForm token={token} flow="forgot-password" />;
}
