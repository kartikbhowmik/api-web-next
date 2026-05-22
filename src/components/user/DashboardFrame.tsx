"use client";

import { usePathname } from "next/navigation";
import { SidebarProvider } from "@/app/context/SidebarContext";
import Sidebar from "@/components/user/sidebar";
import DashboardMainLayout from "@/components/user/main";

export default function DashboardFrame({ children, isAdmin }: { children: React.ReactNode; isAdmin: boolean }) {
  const pathname = usePathname();
  const isAdminDashboardRoute = pathname === "/dashboard/admin" || pathname.startsWith("/dashboard/admin/");

  if (isAdminDashboardRoute) {
    return <>{children}</>;
  }

  return (
    <SidebarProvider>
      <div className="max-w-7xl mx-auto flex min-h-96">
        <Sidebar isAdmin={isAdmin} />
        <DashboardMainLayout>{children}</DashboardMainLayout>
      </div>
    </SidebarProvider>
  );
}
