// app/dashboard/layout.tsx
export default function DashboardMainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex-1 p-8">
      {/* Alert Message Container (mobile only) */}
      <div className="md:hidden text-base text-orange-600 mb-6">
        <p>Good Morning, <b>Kartik Bhowmik</b>. Welcome to Solved PYQs.</p>
      </div>

      {/* Persistent Header Section */}
      <div className="mb-8 flex items-center justify-between">
        <button
          id="sidebar-show-btn"
          className="md:hidden bg-gray-300 w-8 h-8 rounded-md transition duration-300 hover:text-orange-400"
        >
          <i className="fa fa-arrow-right"></i>
        </button>

        {/* Alert Message Container (desktop only) */}
        <div className="hidden md:block text-base text-orange-600">
          <p>Good Morning, <b>Kartik Bhowmik</b>. Welcome to Solved PYQs.</p>
        </div>

        {/* Dynamic Page Content injected here */}
        {children}
      </div>
    </main>
  );
}