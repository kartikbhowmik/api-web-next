"use client";

import { FormEvent, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { Alert, ErrorMessage, Field, inputBaseClass } from "@/components/auth/FormHelpers";
import { mapApiErrors, postJson } from "@/lib/api-client";

type OtpResponse = {
  token: string;
};

export default function RegisterOtpVerifyPage() {
  const router = useRouter();
  const params = useParams<{ token: string }>();
  const token = params.token;
  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError(undefined);
    setFieldErrors({});

    const result = await postJson<OtpResponse>("/api/v1/user/register/otp-verify", {
      token,
      otp,
    });

    if (!result.success) {
      setFormError(result.message);
      setFieldErrors(mapApiErrors(result.errors));
      setIsSubmitting(false);
      return;
    }

    router.push(`/register/create-password/${result.data?.token}`);
  }

  return (
    <AuthShell
      badge="Register"
      title="Verify OTP"
      description="Enter the 6-digit OTP sent to your email to continue registration."
      imageSrc="/assets/imgs/otp-verify.png"
      imageAlt="OTP verification illustration"
      footerText="Need to start over?"
      footerLinkText="Back to register"
      footerHref="/register"
      reverseImage
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <Alert message={formError} />

        <Field label="OTP">
          <input
            type="text"
            maxLength={6}
            inputMode="numeric"
            className={inputBaseClass(Boolean(fieldErrors.otp))}
            placeholder="Enter 6-digit OTP"
            value={otp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
          />
          <ErrorMessage message={fieldErrors.otp} />
        </Field>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
        >
          {isSubmitting ? "Verifying..." : "Verify OTP"}
        </button>
      </form>
    </AuthShell>
  );
}
