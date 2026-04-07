// app/dashboard/layout.tsx
export default function DashboardMainLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex-1 p-8">
      {children}
    </main>
  );
}