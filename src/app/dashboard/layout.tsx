import Sidebar from "@/components/user/sidebar";
import DashboardMainLayout from "@/components/user/main";
import { SidebarProvider } from "@/app/context/SidebarContext";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="max-w-7xl mx-auto flex min-h-96">
        <Sidebar />
        <DashboardMainLayout>
          {children}
        </DashboardMainLayout>
      </div>
    </SidebarProvider>
  );
}
