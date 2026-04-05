"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { Alert, ErrorMessage, Field, inputBaseClass } from "@/components/auth/FormHelpers";
import { mapApiErrors, postJson } from "@/lib/api-client";

type ForgotPasswordResponse = {
  token: string;
};

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [emailOrUserId, setEmailOrUserId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError(undefined);
    setFieldErrors({});

    const result = await postJson<ForgotPasswordResponse>("/api/v1/user/forgot-password", {
      emailOrUserId,
    });

    if (!result.success) {
      setFormError(result.message);
      setFieldErrors(mapApiErrors(result.errors));
      setIsSubmitting(false);
      return;
    }

    router.push(`/forgot-password/otp-verify/${result.data?.token}`);
  }

  return (
    <AuthShell
      badge="Forgot Password"
      title="Reset your password"
      description="Enter your email/username and we'll send you an OTP."
      imageSrc="/assets/imgs/reset-pass.png"
      imageAlt="Reset password illustration"
      footerText="Remember your password?"
      footerLinkText="Login"
      footerHref="/login"
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <Alert message={formError} />

        <Field label="Email, Username, or User ID">
          <input
            type="text"
            className={inputBaseClass(Boolean(fieldErrors.emailOrUserId))}
            value={emailOrUserId}
            onChange={(event) => setEmailOrUserId(event.target.value)}
            placeholder="name@example.com"
          />
          <ErrorMessage message={fieldErrors.emailOrUserId} />
        </Field>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
        >
          {isSubmitting ? "Sending OTP..." : "Send OTP"}
        </button>
      </form>
    </AuthShell>
  );
}
