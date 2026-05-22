import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getEnv } from "@/lib/env";
import { verifyJwt } from "@/lib/jwt";
import AdminShell from "@/components/admin/AdminShell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    redirect("/dashboard");
  }

  try {
    const payload = verifyJwt({ token: accessToken, secret: getEnv().JWT_ACCESS_SECRET });
    if (payload?.role !== "admin") {
      redirect("/dashboard");
    }
  } catch {
    redirect("/dashboard");
  }

  return <AdminShell>{children}</AdminShell>;
}
