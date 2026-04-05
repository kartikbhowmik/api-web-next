import Link from "next/link";

const links = [
  { href: "/register", label: "Register" },
  { href: "/login", label: "Login" },
  { href: "/forgot-password", label: "Forgot Password" },
  { href: "/logout", label: "Logout" },
];

export default function Home() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <div className="rounded-2xl bg-white p-8 shadow-none md:p-12 md:shadow-xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-orange-500">Solved PYQs</p>
        <h1 className="mt-3 text-3xl font-bold text-gray-900">User Authentication Flow</h1>
        <p className="mt-2 text-sm text-gray-600">
          Login, registration, OTP verification, create-password, and logout pages now follow your provided template
          structure.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:max-w-xl">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-orange-500 hover:text-orange-600"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
