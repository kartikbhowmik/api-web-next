"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { Alert, ErrorMessage, Field, inputBaseClass } from "@/components/auth/FormHelpers";
import { mapApiErrors, postJson } from "@/lib/api-client";

type RegisterResponse = {
  token: string;
};

export default function RegisterPage() {
  const router = useRouter();
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError(undefined);
    setFieldErrors({});

    const result = await postJson<RegisterResponse>("/api/v1/user/register", {
      fullname,
      email,
    });

    if (!result.success) {
      setFormError(result.message);
      setFieldErrors(mapApiErrors(result.errors));
      setIsSubmitting(false);
      return;
    }

    router.push(`/register/otp-verify/${result.data?.token}`);
  }

  return (
    <AuthShell
      badge="Register"
      title="Join to Solved PYQs 👋"
      description="Create your account now!"
      imageSrc="/assets/imgs/register.png"
      imageAlt="Register illustration"
      footerText="Already have an account?"
      footerLinkText="Login"
      footerHref="/login"
      reverseImage
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <Alert message={formError} />

        <Field label="Full Name">
          <input
            type="text"
            className={inputBaseClass(Boolean(fieldErrors.fullname))}
            placeholder="John Doe"
            value={fullname}
            onChange={(event) => setFullname(event.target.value)}
          />
          <ErrorMessage message={fieldErrors.fullname} />
        </Field>

        <Field label="Email">
          <input
            type="email"
            className={inputBaseClass(Boolean(fieldErrors.email))}
            placeholder="name@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <ErrorMessage message={fieldErrors.email} />
        </Field>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
        >
          {isSubmitting ? "Sending OTP..." : "Get OTP"}
        </button>
      </form>
    </AuthShell>
  );
}
