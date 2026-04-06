import Navbar from "@/components/Navber";
import Footer from "@/components/Footer";
import Sidebar from "@/components/user/sidebar";
import DashboardMainLayout from "@/components/user/main";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
    return(
        <>
        <div className="max-w-7xl mx-auto flex min-h-96">
            <Sidebar/>
            <DashboardMainLayout>
                {children}
            </DashboardMainLayout>
        </div>
        </>
    )
}