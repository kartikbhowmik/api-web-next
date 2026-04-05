"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { Alert, ErrorMessage, Field, inputBaseClass } from "@/components/auth/FormHelpers";
import { mapApiErrors, postJson } from "@/lib/api-client";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const successMessage = useMemo(() => {
    if (searchParams.get("registered") === "1") return "Registration completed. Please login.";
    if (searchParams.get("reset") === "1") return "Password updated. You can login now.";
    return undefined;
  }, [searchParams]);

  const [emailOrUserid, setEmailOrUserid] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError(undefined);
    setFieldErrors({});

    const result = await postJson("/api/v1/user/login", {
      emailOrUserid,
      password,
      clientType: "web",
    });

    if (!result.success) {
      setFormError(result.message);
      setFieldErrors(mapApiErrors(result.errors));
      setIsSubmitting(false);
      return;
    }

    router.push("/");
  }

  return (
    <AuthShell
      badge="Login"
      title="Welcome Back 👋"
      description="Login to continue learning."
      imageSrc="/assets/imgs/login.png"
      imageAlt="Login illustration"
      footerText="Need a new account?"
      footerLinkText="Create Account"
      footerHref="/register"
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <Alert message={successMessage} type="success" />
        <Alert message={formError} />

        <Field label="Email or Username">
          <input
            type="text"
            className={inputBaseClass(Boolean(fieldErrors.emailOrUserid))}
            value={emailOrUserid}
            onChange={(event) => setEmailOrUserid(event.target.value)}
            placeholder="name@example.com"
          />
          <ErrorMessage message={fieldErrors.emailOrUserid} />
        </Field>

        <Field label="Password">
          <input
            type="password"
            className={inputBaseClass(Boolean(fieldErrors.password))}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
          />
          <ErrorMessage message={fieldErrors.password} />
        </Field>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>

      <div className="mt-4 text-right text-sm">
        <Link className="font-medium text-blue-700 hover:underline" href="/forgot-password">
          Forgot password?
        </Link>
      </div>
    </AuthShell>
  );
}
