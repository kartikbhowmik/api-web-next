import Link from "next/link";

const links = [
  { href: "/register", label: "Register" },
  { href: "/login", label: "Login" },
  { href: "/forgot-password", label: "Forgot Password" },
  { href: "/logout", label: "Logout" },
];

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-slate-100 px-4 py-10 sm:px-6">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-xl sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Solved PYQs</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">User Authentication UI</h1>
        <p className="mt-2 text-sm text-slate-600">
          Next.js screens are ready for register, login, logout, and forgot-password flows integrated with API routes.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-700"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
