import Sidebar from "@/components/user/sidebar";
import DashboardMainLayout from "@/components/user/main";
import { SidebarProvider } from "@/app/context/SidebarContext";
import { cookies } from "next/headers";
import { getEnv } from "@/lib/env";
import { verifyJwt } from "@/lib/jwt";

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

  return (
    <SidebarProvider>
      <div className="max-w-7xl mx-auto flex min-h-96">
        <Sidebar isAdmin={isAdmin} />
        <DashboardMainLayout>
          {children}
        </DashboardMainLayout>
      </div>
    </SidebarProvider>
  );
}
