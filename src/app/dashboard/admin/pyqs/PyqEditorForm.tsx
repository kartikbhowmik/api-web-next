"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaArrowLeft, FaBook, FaBoxes, FaCheckCircle, FaEye, FaFileAlt, FaFolder, FaLink, FaListOl, FaQuestionCircle, FaSave, FaSpinner, FaTags } from "react-icons/fa";

export type PyqEditorKind = "set" | "pyq" | "category" | "subject" | "chapter";
type Status = "public" | "private" | "draft";

type PyqFormState = {
  name: string;
  slug: string;
  question: string;
  options: string;
  answer: number;
  level: "easy" | "moderate" | "hard";
  icon: string;
  thumbnail: string;
  description: string;
  category_id: string;
  pyq_set_id: string;
  subject_id: string;
  chapter_id: string;
  total_questions: number;
  total_sets: number;
  total_bookmarks: number;
  is_paid: boolean;
  price: number;
  validity_in_month: number;
  free_trialable: boolean;
  free_trial_days: number;
  status: Status;
};

type PyqEditorFormProps = {
  kind: PyqEditorKind;
  mode: "create" | "edit";
  initialValues?: Partial<PyqFormState>;
  entityId?: string;
};

const titles: Record<PyqEditorKind, { label: string; icon: React.ReactNode; backTab: string }> = {
  set: { label: "PYQ Set", icon: <FaBoxes />, backTab: "" },
  pyq: { label: "PYQ", icon: <FaQuestionCircle />, backTab: "?tab=pyqs" },
  category: { label: "Category", icon: <FaFolder />, backTab: "?tab=categories" },
  subject: { label: "Subject", icon: <FaBook />, backTab: "?tab=subjects" },
  chapter: { label: "Chapter", icon: <FaListOl />, backTab: "?tab=chapters" },
};

const defaults: PyqFormState = {
  name: "",
  slug: "",
  question: "",
  options: "",
  answer: 1,
  level: "easy",
  icon: "",
  thumbnail: "",
  description: "",
  category_id: "",
  pyq_set_id: "",
  subject_id: "",
  chapter_id: "",
  total_questions: 0,
  total_sets: 0,
  total_bookmarks: 0,
  is_paid: true,
  price: 0,
  validity_in_month: 1,
  free_trialable: true,
  free_trial_days: 0,
  status: "draft",
};

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function toNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export default function PyqEditorForm({ kind, mode, initialValues, entityId }: PyqEditorFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({ ...defaults, ...initialValues });
  const [slugEdited, setSlugEdited] = useState(Boolean(initialValues?.slug));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const meta = titles[kind];

  const updateField = (key: keyof PyqFormState, value: string | number | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (kind === "pyq") {
      if (!form.question.trim()) nextErrors.question = "Question is required.";
      if (!form.pyq_set_id.trim()) nextErrors.pyq_set_id = "PYQ set id is required.";
      if (!form.subject_id.trim()) nextErrors.subject_id = "Subject id is required.";
    } else {
      if (!form.name.trim()) nextErrors.name = `${meta.label} name is required.`;
    }
    if (!form.slug.trim()) nextErrors.slug = "Slug is required.";
    if (form.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) nextErrors.slug = "Use lowercase letters, numbers, and hyphens.";
    if ((kind === "set" || kind === "category") && !form.category_id.trim() && kind === "set") nextErrors.category_id = "Category id is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const normalizeApiErrors = (issues?: Array<{ field?: string; message?: string }>) => {
    return (issues ?? []).reduce<Record<string, string | undefined>>((acc, issue) => {
      if (issue.field) acc[issue.field] = issue.message ?? "Invalid value";
      return acc;
    }, {});
  };

  const endpointMap: Record<PyqEditorKind, string> = {
    set: "/api/v1/admin/pyq-sets",
    pyq: "/api/v1/admin/pyqs",
    category: "/api/v1/admin/pyq-categories",
    subject: "/api/v1/admin/pyq-subjects",
    chapter: "/api/v1/admin/pyq-chapters",
  };

  const buildPayload = () => {
    if (kind === "pyq") {
      return {
        question: form.question,
        options: form.options.split("\n").map((text) => ({ text: text.trim() })).filter((option) => option.text),
        answer: form.answer,
        video: form.thumbnail,
        level: form.level,
        pyq_set_id: form.pyq_set_id,
        subject_id: form.subject_id,
        chapter_id: form.chapter_id,
        total_bookmarks: form.total_bookmarks,
        status: form.status,
      };
    }
    return form;
  };

  const save = async () => {
    if (!validate()) return;
    setSaving(true);
    setApiError(null);
    try {
      const response = await fetch(mode === "create" ? endpointMap[kind] : `${endpointMap[kind]}/${entityId}`, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrors(normalizeApiErrors(payload.errors));
        setApiError(payload.message ?? `Unable to save ${meta.label.toLowerCase()}.`);
        return;
      }
      setToast(payload.message ?? `${meta.label} ${mode === "create" ? "created" : "updated"} successfully.`);
      router.refresh();
      window.setTimeout(() => setToast(null), 2800);
    } catch {
      setApiError(`Network error while saving ${meta.label.toLowerCase()}. Please try again.`);
    } finally {
      setSaving(false);
    }
  };

  const primaryName = kind === "pyq" ? form.question : form.name;

  return (
    <section className="space-y-5 p-2 sm:p-4">
      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link href={`/dashboard/admin/pyqs${meta.backTab}`} className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600"><FaArrowLeft /> Back to PYQs</Link>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-blue-50 text-blue-600">{meta.icon}</span>
            <div>
              <h1 className="text-2xl font-bold text-gray-950">{mode === "create" ? "Create" : "Edit"} {meta.label}</h1>
              <p className="mt-1 text-sm text-gray-500">Fields mirror the PYQ mongoose models so this screen is ready for create and update APIs.</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/dashboard/admin/pyqs/view/${kind}/preview`} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-blue-500 hover:text-blue-600"><FaEye /> Preview</Link>
          <button type="button" onClick={save} disabled={saving} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70">{saving ? <FaSpinner className="animate-spin" /> : <FaSave />} Save</button>
        </div>
      </div>

      {apiError && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{apiError}</div>}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <Panel icon={meta.icon} title={`${meta.label} Details`}>
            <div className="grid gap-4 md:grid-cols-2">
              {kind === "pyq" ? (
                <TextAreaField label="Question" value={form.question} error={errors.question} onChange={(value) => { updateField("question", value); if (!slugEdited) updateField("slug", slugify(value.slice(0, 80))); }} rows={6} className="md:col-span-2" />
              ) : (
                <TextField label="Name" value={form.name} error={errors.name} onChange={(value) => { updateField("name", value); if (!slugEdited) updateField("slug", slugify(value)); }} className="md:col-span-2" />
              )}
              <SlugField value={form.slug} error={errors.slug} onChange={(value) => { setSlugEdited(true); updateField("slug", slugify(value)); }} />
              <StatusField value={form.status} onChange={(value) => updateField("status", value)} />
              {kind === "set" && <TextAreaField label="Description" value={form.description} onChange={(value) => updateField("description", value)} rows={8} className="md:col-span-2" />}
              {kind === "pyq" && <TextAreaField label="Options (one per line)" value={form.options} onChange={(value) => updateField("options", value)} rows={8} className="md:col-span-2" />}
            </div>
          </Panel>
        </div>
        <aside className="space-y-5">
          {(kind === "set" || kind === "pyq") && (
            <Panel icon={<FaTags className="text-violet-600" />} title="Relations">
              {kind === "set" && <TextField label="Category ID" value={form.category_id} error={errors.category_id} onChange={(value) => updateField("category_id", value)} placeholder="PYQSetCategory ObjectId" />}
              {kind === "pyq" && <><TextField label="PYQ Set ID" value={form.pyq_set_id} error={errors.pyq_set_id} onChange={(value) => updateField("pyq_set_id", value)} placeholder="PYQSet ObjectId" /><TextField label="Subject ID" value={form.subject_id} error={errors.subject_id} onChange={(value) => updateField("subject_id", value)} placeholder="PYQSubject ObjectId" /><TextField label="Chapter ID" value={form.chapter_id} onChange={(value) => updateField("chapter_id", value)} placeholder="PYQChapter ObjectId" /></>}
            </Panel>
          )}
          <Panel icon={<FaFileAlt className="text-blue-600" />} title="Model Fields">
            {kind === "set" && <><TextField label="Icon" value={form.icon} onChange={(value) => updateField("icon", value)} /><TextField label="Thumbnail ID" value={form.thumbnail} onChange={(value) => updateField("thumbnail", value)} /><NumberField label="Total Questions" value={form.total_questions} onChange={(value) => updateField("total_questions", value)} /><ToggleField label="Paid set" checked={form.is_paid} onChange={(value) => updateField("is_paid", value)} /><NumberField label="Price" value={form.price} onChange={(value) => updateField("price", value)} /><NumberField label="Validity (months)" value={form.validity_in_month} onChange={(value) => updateField("validity_in_month", value)} /><ToggleField label="Free trialable" checked={form.free_trialable} onChange={(value) => updateField("free_trialable", value)} /><NumberField label="Free trial days" value={form.free_trial_days} onChange={(value) => updateField("free_trial_days", value)} /></>}
            {kind === "pyq" && <><NumberField label="Answer index" value={form.answer} onChange={(value) => updateField("answer", value)} /><SelectField label="Level" value={form.level} options={["easy", "moderate", "hard"]} onChange={(value) => updateField("level", value)} /><TextField label="Video ID" value={form.thumbnail} onChange={(value) => updateField("thumbnail", value)} placeholder="Storage ObjectId" /><NumberField label="Total Bookmarks" value={form.total_bookmarks} onChange={(value) => updateField("total_bookmarks", value)} /></>}
            {kind === "category" && <><NumberField label="Total Sets" value={form.total_sets} onChange={(value) => updateField("total_sets", value)} /><TextAreaField label="Description" value={form.description} onChange={(value) => updateField("description", value)} rows={5} /></>}
            {(kind === "subject" || kind === "chapter") && <NumberField label="Total Questions" value={form.total_questions} onChange={(value) => updateField("total_questions", value)} />}
          </Panel>
        </aside>
      </div>

      {toast && <div className="fixed right-4 top-4 z-50 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 shadow-lg"><FaCheckCircle />{toast}</div>}
      <div className="sr-only" aria-live="polite">Current draft: {primaryName}</div>
    </section>
  );
}

function Panel({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">{icon} {title}</div><div className="space-y-4">{children}</div></div>;
}

function TextField({ label, value, onChange, error, placeholder, className = "" }: { label: string; value: string; onChange: (value: string) => void; error?: string; placeholder?: string; className?: string }) {
  return <label className={className}><span className="mb-1 block text-xs font-semibold uppercase text-gray-500">{label}</span><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500 ${error ? "border-rose-500" : "border-gray-300"}`} />{error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}</label>;
}

function TextAreaField({ label, value, onChange, error, rows = 4, className = "" }: { label: string; value: string; onChange: (value: string) => void; error?: string; rows?: number; className?: string }) {
  return <label className={className}><span className="mb-1 block text-xs font-semibold uppercase text-gray-500">{label}</span><textarea value={value} onChange={(event) => onChange(event.target.value)} rows={rows} className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500 ${error ? "border-rose-500" : "border-gray-300"}`} />{error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}</label>;
}

function SlugField({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  return <label><span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Slug</span><div className="relative"><FaLink className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={value} onChange={(event) => onChange(event.target.value)} className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 ${error ? "border-rose-500" : "border-gray-300"}`} /></div>{error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}</label>;
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <label><span className="mb-1 block text-xs font-semibold uppercase text-gray-500">{label}</span><input type="number" min="0" value={value} onChange={(event) => onChange(toNumber(event.target.value))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500" /></label>;
}

function StatusField({ value, onChange }: { value: Status; onChange: (value: Status) => void }) {
  return <SelectField label="Status" value={value} options={["public", "private", "draft"]} onChange={(next) => onChange(next as Status)} />;
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label><span className="mb-1 block text-xs font-semibold uppercase text-gray-500">{label}</span><select value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm capitalize outline-none focus:border-blue-500">{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>;
}

function ToggleField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-gray-200 px-3 py-2"><span className="text-sm font-medium text-gray-700">{label}</span><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 accent-blue-600" /></label>;
}
