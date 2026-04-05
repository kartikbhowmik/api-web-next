"use client";

import { FormEvent, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { Alert, ErrorMessage, Field, inputBaseClass } from "@/components/auth/FormHelpers";
import { mapApiErrors, postJson } from "@/lib/api-client";

export default function ForgotPasswordCreatePasswordPage() {
  const router = useRouter();
  const params = useParams<{ token: string }>();
  const token = params.token;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError(undefined);
    setFieldErrors({});

    const result = await postJson("/api/v1/user/forgot-password/create-password", {
      token,
      password,
      confirmPassword,
    });

    if (!result.success) {
      setFormError(result.message);
      setFieldErrors(mapApiErrors(result.errors));
      setIsSubmitting(false);
      return;
    }

    router.push("/login?reset=1");
  }

  return (
    <AuthShell
      badge="Forgot Password"
      title="Create new password"
      description="Your OTP is verified. Set a new secure password."
      imageSrc="/assets/imgs/my-password-pana.png"
      imageAlt="Create password illustration"
      footerText="Back to"
      footerLinkText="Login"
      footerHref="/login"
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <Alert message={formError} />

        <Field label="New Password">
          <input
            type="password"
            className={inputBaseClass(Boolean(fieldErrors.password))}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Minimum 8 characters"
          />
          <ErrorMessage message={fieldErrors.password} />
        </Field>

        <Field label="Confirm Password">
          <input
            type="password"
            className={inputBaseClass(Boolean(fieldErrors.confirmPassword))}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Re-enter new password"
          />
          <ErrorMessage message={fieldErrors.confirmPassword} />
        </Field>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
        >
          {isSubmitting ? "Updating password..." : "Update password"}
        </button>
      </form>
    </AuthShell>
  );
}
