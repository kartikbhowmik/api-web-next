import type { ReactNode } from "react";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

export function inputBaseClass(hasError?: boolean) {
  return `w-full rounded-lg border bg-white px-4 py-3 text-sm text-slate-900 outline-none transition ${
    hasError
      ? "border-red-400 ring-2 ring-red-100"
      : "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
