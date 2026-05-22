import { cookies } from "next/headers";
import { getEnv } from "@/lib/env";
import { verifyJwt } from "@/lib/jwt";
import DashboardFrame from "@/components/user/DashboardFrame";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  let isAdmin = false;

  if (accessToken) {
    try {
      const payload = verifyJwt({ token: accessToken, secret: getEnv().JWT_ACCESS_SECRET });
      isAdmin = payload?.role === "admin";
    } catch {
      isAdmin = false;
    }
  }

  return <DashboardFrame isAdmin={isAdmin}>{children}</DashboardFrame>;
}
