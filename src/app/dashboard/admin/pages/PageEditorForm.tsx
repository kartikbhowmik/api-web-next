"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaArrowLeft, FaCheckCircle, FaEye, FaFileAlt, FaLink, FaSave, FaSpinner, FaTimes } from "react-icons/fa";

type PageStatus = "public" | "private";

type PageFormState = {
  name: string;
  slug: string;
  content: string;
  meta_title: string;
  meta_description: string;
  status: PageStatus;
};

type ApiError = { field?: string; message?: string };

type PageEditorFormProps = {
  mode: "create" | "edit";
  initialValues?: Partial<PageFormState>;
  pageId?: string;
};

const defaults: PageFormState = {
  name: "",
  slug: "",
  content: "",
  meta_title: "",
  meta_description: "",
  status: "public",
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeErrors(errors?: ApiError[]) {
  return (errors ?? []).reduce<Record<string, string>>((acc, error) => {
    if (error.field) acc[error.field] = error.message ?? "Invalid value";
    return acc;
  }, {});
}

export default function PageEditorForm({ mode, initialValues, pageId }: PageEditorFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<PageFormState>({ ...defaults, ...initialValues });
  const [slugEdited, setSlugEdited] = useState(Boolean(initialValues?.slug));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const previewUrl = useMemo(() => `/page/${form.slug || "preview"}`, [form.slug]);

  const updateField = (key: keyof PageFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = "Page name is required.";
    if (!form.slug.trim()) nextErrors.slug = "Slug is required.";
    if (form.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) nextErrors.slug = "Use lowercase letters, numbers, and hyphens.";
    if (!form.content.trim()) nextErrors.content = "Page content is required.";
    if (form.meta_title.length > 160) nextErrors.meta_title = "Meta title must be 160 characters or less.";
    if (form.meta_description.length > 320) nextErrors.meta_description = "Meta description must be 320 characters or less.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setFatalError(null);
    try {
      const response = await fetch(mode === "create" ? "/api/v1/admin/pages" : `/api/v1/admin/pages/${pageId}`, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrors(normalizeErrors(payload.errors));
        setFatalError(payload.message ?? "Unable to save page.");
        return;
      }
      setToast(`Page ${mode === "create" ? "created" : "updated"} successfully.`);
      router.refresh();
      if (mode === "create") {
        window.setTimeout(() => router.push("/dashboard/admin/pages"), 900);
      }
    } catch {
      setFatalError("Network error while saving page. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-5 p-2 sm:p-4">
      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link href="/dashboard/admin/pages" className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-orange-600">
            <FaArrowLeft /> Back to pages
          </Link>
          <h1 className="text-2xl font-bold text-gray-950">{mode === "create" ? "Create" : "Edit"} Page</h1>
          <p className="mt-1 text-sm text-gray-500">Create policy, marketing, and static pages served by the public page route.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={previewUrl} className="inline-flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-orange-500 hover:text-orange-600">
            <FaEye /> Preview
          </Link>
          <button form="page-editor-form" type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-orange-600 disabled:cursor-wait disabled:opacity-70">
            {saving ? <FaSpinner className="animate-spin" /> : <FaSave />} {saving ? "Saving..." : "Save Page"}
          </button>
        </div>
      </div>

      {fatalError && <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"><FaTimes />{fatalError}</div>}
      {toast && <div className="fixed right-4 top-4 z-50 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 shadow-lg"><FaCheckCircle />{toast}</div>}

      <form id="page-editor-form" onSubmit={save} className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <Panel icon={<FaFileAlt className="text-orange-500" />} title="Page content">
            <TextField label="Page name" value={form.name} error={errors.name} onChange={(value) => {
              updateField("name", value);
              if (!slugEdited) updateField("slug", slugify(value));
            }} placeholder="Privacy Policy" />
            <label>
              <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Slug</span>
              <div className="relative">
                <FaLink className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.slug} onChange={(event) => { setSlugEdited(true); updateField("slug", slugify(event.target.value)); }} className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none focus:border-orange-500 ${errors.slug ? "border-rose-500" : "border-gray-300"}`} />
              </div>
              {errors.slug && <span className="mt-1 block text-xs text-rose-600">{errors.slug}</span>}
            </label>
            <TextAreaField label="Content" value={form.content} error={errors.content} onChange={(value) => updateField("content", value)} rows={14} />
          </Panel>
        </div>

        <aside className="space-y-5">
          <Panel icon={<FaFileAlt className="text-blue-500" />} title="Publishing">
            <label>
              <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Status</span>
              <select value={form.status} onChange={(event) => updateField("status", event.target.value as PageStatus)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm capitalize outline-none focus:border-orange-500">
                <option value="public">public</option>
                <option value="private">private</option>
              </select>
            </label>
          </Panel>
          <Panel icon={<FaFileAlt className="text-violet-500" />} title="SEO">
            <TextField label="Meta title" value={form.meta_title} error={errors.meta_title} onChange={(value) => updateField("meta_title", value)} placeholder="Optional SEO title" />
            <TextAreaField label="Meta description" value={form.meta_description} error={errors.meta_description} onChange={(value) => updateField("meta_description", value)} rows={5} />
          </Panel>
        </aside>
      </form>
    </section>
  );
}

function Panel({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">{icon} {title}</div><div className="space-y-4">{children}</div></div>;
}

function TextField({ label, value, onChange, error, placeholder }: { label: string; value: string; onChange: (value: string) => void; error?: string; placeholder?: string }) {
  return <label><span className="mb-1 block text-xs font-semibold uppercase text-gray-500">{label}</span><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-orange-500 ${error ? "border-rose-500" : "border-gray-300"}`} />{error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}</label>;
}

function TextAreaField({ label, value, onChange, error, rows = 4 }: { label: string; value: string; onChange: (value: string) => void; error?: string; rows?: number }) {
  return <label><span className="mb-1 block text-xs font-semibold uppercase text-gray-500">{label}</span><textarea value={value} onChange={(event) => onChange(event.target.value)} rows={rows} className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-orange-500 ${error ? "border-rose-500" : "border-gray-300"}`} />{error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}</label>;
}
