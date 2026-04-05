import Image from "next/image";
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
  imageSrc?: string;
  imageAlt?: string;
  reverseImage?: boolean;
};

export function AuthShell({
  badge,
  title,
  description,
  children,
  footerText,
  footerLinkText,
  footerHref,
  imageSrc,
  imageAlt = "Authentication illustration",
  reverseImage = false,
}: AuthShellProps) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex items-center justify-center">
        <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-2xl bg-white shadow-none md:grid-cols-2 md:shadow-xl">
          <div
            className={`hidden items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-600 p-10 md:flex ${
              reverseImage ? "md:order-2" : ""
            }`}
          >
            {imageSrc ? (
              <Image src={imageSrc} alt={imageAlt} width={360} height={360} className="max-w-sm drop-shadow-xl" priority />
            ) : (
              <div className="text-center text-white">
                <p className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide">{badge}</p>
                <h1 className="mt-4 text-3xl font-bold">Solved PYQs</h1>
              </div>
            )}
          </div>

          <div className="p-8 sm:p-12">
            <h2 className="mb-2 text-3xl font-bold text-gray-800">{title}</h2>
            <p className="mb-8 text-gray-500">{description}</p>

            <div className="space-y-6">{children}</div>

            {footerText && footerLinkText && footerHref ? (
              <div className="mt-4 flex justify-between text-sm">
                <span className="text-gray-500">{footerText}</span>
                <Link className="text-blue-600 hover:underline" href={footerHref}>
                  {footerLinkText}
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
