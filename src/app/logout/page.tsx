"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { Alert } from "@/components/auth/FormHelpers";
import { postJson } from "@/lib/api-client";

export default function LogoutPage() {
  const router = useRouter();
  const [message, setMessage] = useState("Signing you out...");
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;

    (async () => {
      const result = await postJson("/api/v1/user/logout");

      if (!active) return;

      if (!result.success) {
        setHasError(true);
        setMessage(result.message || "Unable to logout now. Try again.");
        return;
      }

      setMessage("Logout successful. Redirecting to login...");
      setTimeout(() => {
        router.replace("/login");
      }, 1000);
    })();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <AuthShell
      badge="Logout"
      title="Logging out"
      description="Please wait while we clear your session."
    >
      <Alert message={message} type={hasError ? "error" : "success"} />
    </AuthShell>
  );
}
