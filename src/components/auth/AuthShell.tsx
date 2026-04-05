import Link from "next/link";
import type { ReactNode } from "react";

type AuthShellProps = {
  badge: string;
  title: string;
  description: string;
  children: ReactNode;
  footerText?: string;
  footerLinkText?: string;
  footerHref?: string;
};

export function AuthShell({
  badge,
  title,
  description,
  children,
  footerText,
  footerLinkText,
  footerHref,
}: AuthShellProps) {
  return (
    <main className="flex flex-1 items-center justify-center bg-slate-100 px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl lg:grid-cols-2">
        <section className="hidden bg-gradient-to-br from-blue-600 to-indigo-700 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              {badge}
            </p>
            <h1 className="mt-6 text-4xl font-bold leading-tight">Solved PYQs</h1>
            <p className="mt-4 text-base text-blue-100">
              Secure account flow for registration, login, and password recovery.
            </p>
          </div>
          <p className="text-sm text-blue-100">Fast, secure, and user friendly authentication UX.</p>
        </section>

        <section className="p-6 sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">{badge}</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">{title}</h2>
          <p className="mt-2 text-sm text-slate-500">{description}</p>

          <div className="mt-8">{children}</div>

          {footerText && footerLinkText && footerHref ? (
            <p className="mt-6 text-sm text-slate-600">
              {footerText}{" "}
              <Link className="font-semibold text-blue-700 hover:text-blue-800 hover:underline" href={footerHref}>
                {footerLinkText}
              </Link>
            </p>
          ) : null}
        </section>
      </div>
    </main>
  );
}
