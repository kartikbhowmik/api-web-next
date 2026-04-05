import type { ReactNode } from "react";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="relative block">
      {children}
      <span className="pointer-events-none absolute -top-2 left-3 bg-white px-1 text-xs font-medium text-gray-500">{label}</span>
    </label>
  );
}

export function inputBaseClass(hasError?: boolean) {
  return `w-full rounded-lg border px-4 py-3 text-sm text-gray-900 transition outline-none focus:ring-2 focus:ring-blue-500 ${
    hasError ? "border-red-400" : "border-gray-300"
  }`;
}

export function ErrorMessage({ message }: { message?: string }) {
  if (!message) return null;

  return <p className="mt-1 text-xs font-medium text-red-600">{message}</p>;
}

export function Alert({ message, type = "error" }: { message?: string; type?: "error" | "success" }) {
  if (!message) return null;

  const tone =
    type === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : "border-red-200 bg-red-50 text-red-700";

  return <p className={`rounded-lg border px-3 py-2 text-sm ${tone}`}>{message}</p>;
}
