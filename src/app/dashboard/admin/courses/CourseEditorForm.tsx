"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaArrowLeft,
  FaBookOpen,
  FaCheck,
  FaCheckCircle,
  FaEye,
  FaFileAlt,
  FaFolder,
  FaGraduationCap,
  FaImage,
  FaInfoCircle,
  FaLink,
  FaPlayCircle,
  FaSave,
  FaSpinner,
  FaVolumeUp,
  FaTimes,
} from "react-icons/fa";

export type CourseEditorKind = "course" | "class" | "category";

type Status = "public" | "private" | "draft" | "trash";

type CourseFormState = {
  name: string;
  slug: string;
  thumbnail: string;
  category: string;
  total_classes: number;
  description: string;
  meta_description: string;
  status: Status;
};

type ClassFormState = {
  title: string;
  slug: string;
  video: string;
  content: string;
  notes: string;
  course_id: string;
  ad: string;
  total_bookmarks: number;
  total_comments: number;
  allow_comments: boolean;
  show_comments: boolean;
  status: Status;
};

type CategoryFormState = {
  name: string;
  slug: string;
  total_courses: number;
  total_classes: number;
  status: Status;
};

type CourseEditorFormProps = {
  kind: CourseEditorKind;
  mode: "create" | "edit";
  initialValues?: Partial<CourseFormState & ClassFormState & CategoryFormState>;
  entityId?: string;
};

const titles: Record<CourseEditorKind, string> = {
  course: "Course",
  class: "Class",
  category: "Category",
};

const courseDefaults: CourseFormState = {
  name: "",
  slug: "",
  thumbnail: "",
  category: "",
  total_classes: 0,
  description: "",
  meta_description: "",
  status: "draft",
};

const classDefaults: ClassFormState = {
  title: "",
  slug: "",
  video: "",
  content: "",
  notes: "",
  course_id: "",
  ad: "",
  total_bookmarks: 0,
  total_comments: 0,
  allow_comments: true,
  show_comments: true,
  status: "draft",
};

const categoryDefaults: CategoryFormState = {
  name: "",
  slug: "",
  total_courses: 0,
  total_classes: 0,
  status: "draft",
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}


function playSuccessSound() {
  try {
    const AudioContextCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;
    const audio = new AudioContextCtor();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(660, audio.currentTime);
    osc.frequency.exponentialRampToValueAtTime(990, audio.currentTime + 0.14);
    gain.gain.setValueAtTime(0.001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, audio.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.3);
  } catch {}
}

export default function CourseEditorForm({ kind, mode, initialValues, entityId }: CourseEditorFormProps) {
  const router = useRouter();
  const defaultValues = kind === "course" ? courseDefaults : kind === "class" ? classDefaults : categoryDefaults;
  const [form, setForm] = useState({ ...defaultValues, ...initialValues });
  const [slugEdited, setSlugEdited] = useState(Boolean(initialValues?.slug));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const title = titles[kind];

  const notesList = useMemo(() => {
    if (kind !== "class" || !("notes" in form)) return [];
    return String(form.notes)
      .split(",")
      .map((note) => note.trim())
      .filter(Boolean);
  }, [form, kind]);

  const updateField = (key: string, value: string | number | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    const nameValue = "name" in form ? String(form.name) : "title" in form ? String(form.title) : "";
    const slugValue = "slug" in form ? String(form.slug) : "";

    if (!nameValue.trim()) nextErrors[kind === "class" ? "title" : "name"] = `${title} name is required.`;
    if (nameValue.trim().length > 140) nextErrors[kind === "class" ? "title" : "name"] = "Keep this 140 characters or less.";
    if (!slugValue.trim()) nextErrors.slug = "Slug is required.";
    if (slugValue && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slugValue)) nextErrors.slug = "Use lowercase letters, numbers, and hyphens.";
    if (kind === "course" && "description" in form && !String(form.description).trim()) nextErrors.description = "Description is required.";
    if (kind === "course" && "meta_description" in form && !String(form.meta_description).trim()) nextErrors.meta_description = "Meta description is required.";
    if (kind === "class" && "course_id" in form && !String(form.course_id).trim()) nextErrors.course_id = "Course id is required.";
    if (kind === "class" && "content" in form && !String(form.content).trim()) nextErrors.content = "Content is required.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const normalizeApiErrors = (issues?: Array<{ field?: string; message?: string }>) => {
    return (issues ?? []).reduce<Record<string, string | undefined>>((acc, issue) => {
      if (issue.field) acc[issue.field] = issue.message ?? "Invalid value";
      return acc;
    }, {});
  };

  const endpoint = kind === "course" ? "/api/v1/admin/courses" : kind === "class" ? "/api/v1/admin/classes" : "/api/v1/admin/course-categories";

  const buildPayload = () => {
    if (kind === "course") {
      const values = form as CourseFormState;
      return values;
    }
    if (kind === "class") {
      const values = form as ClassFormState;
      return { ...values, notes: values.notes };
    }
    const values = form as CategoryFormState;
    return values;
  };

  const save = async () => {
    if (!validate()) return;

    setSaving(true);
    setApiError(null);
    try {
      const response = await fetch(mode === "create" ? endpoint : `${endpoint}/${entityId}`, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrors(normalizeApiErrors(payload.errors));
        setApiError(payload.message ?? `Unable to save ${title.toLowerCase()}.`);
        return;
      }
      const message = payload.message ?? `${title} ${mode === "create" ? "created" : "updated"} successfully.`;
      setSaved(true);
      setToast(message);
      playSuccessSound();
      window.sessionStorage.setItem("courses:toast", message);
      router.refresh();
      window.setTimeout(() => router.push(`/dashboard/admin/courses${kind === "category" ? "?tab=categories" : kind === "class" ? "?tab=classes" : ""}`), 1200);
    } catch {
      setApiError(`Network error while saving ${title.toLowerCase()}. Please try again.`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-5 p-2 sm:p-4">
      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link href="/dashboard/admin/courses" className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600">
            <FaArrowLeft /> Back to courses
          </Link>
          <h1 className="text-2xl font-bold text-gray-950">{mode === "create" ? "Create" : "Edit"} {title}</h1>
          <p className="mt-1 text-sm text-gray-500">Fields match the course models, keeping this form ready for create and update APIs.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/dashboard/admin/courses/view/${kind}/preview`} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-blue-500 hover:text-blue-600">
            <FaEye /> Preview
          </Link>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-75"
          >
            {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
            {saving ? "Saving..." : mode === "create" ? `Create ${title}` : "Save Changes"}
          </button>
        </div>
      </div>

      {apiError && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{apiError}</div>}

      {kind === "course" && "name" in form && <CourseFields form={form as CourseFormState} errors={errors} slugEdited={slugEdited} setSlugEdited={setSlugEdited} updateField={updateField} />}
      {kind === "class" && "title" in form && <ClassFields form={form as ClassFormState} errors={errors} notesList={notesList} slugEdited={slugEdited} setSlugEdited={setSlugEdited} updateField={updateField} />}
      {kind === "category" && "name" in form && <CategoryFields form={form as CategoryFormState} errors={errors} slugEdited={slugEdited} setSlugEdited={setSlugEdited} updateField={updateField} />}

      {(saving || saved) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 p-4 backdrop-blur-sm">
          <div className="admin-processing-card flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-4 text-sm font-semibold text-gray-800 shadow-2xl">
            {saved ? <FaCheckCircle className="text-emerald-600" /> : <FaSpinner className="animate-spin text-blue-600" />}
            {saved ? <span className="inline-flex items-center gap-2">Success! Redirecting<FaVolumeUp className="text-emerald-500" /></span> : `Saving ${title.toLowerCase()}...`}
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed right-4 top-4 z-[60] flex max-w-sm items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-lg">
          <span className="mt-0.5 grid h-5 w-5 place-items-center rounded-full bg-emerald-600 text-white">
            <FaCheck className="text-xs" />
          </span>
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} className="ml-2 cursor-pointer text-emerald-700 hover:text-emerald-900">
            <FaTimes />
          </button>
        </div>
      )}
    </section>
  );
}

type SharedFieldProps = {
  errors: Record<string, string | undefined>;
  slugEdited: boolean;
  setSlugEdited: (value: boolean) => void;
  updateField: (key: string, value: string | number | boolean) => void;
};

function CourseFields({ form, errors, slugEdited, setSlugEdited, updateField }: SharedFieldProps & { form: CourseFormState }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-5">
        <Panel icon={<FaInfoCircle className="text-blue-600" />} title="Core Details">
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label="Name" value={form.name} error={errors.name} onChange={(value) => {
              updateField("name", value);
              if (!slugEdited) updateField("slug", slugify(value));
            }} className="md:col-span-2" />
            <SlugField value={form.slug} error={errors.slug} onChange={(value) => {
              setSlugEdited(true);
              updateField("slug", slugify(value));
            }} />
            <StatusField value={form.status} onChange={(value) => updateField("status", value)} />
            <TextAreaField label="Description" value={form.description} error={errors.description} onChange={(value) => updateField("description", value)} className="md:col-span-2" />
            <TextAreaField label="Meta Description" value={form.meta_description} error={errors.meta_description} onChange={(value) => updateField("meta_description", value)} className="md:col-span-2" />
          </div>
        </Panel>
      </div>
      <aside className="space-y-5">
        <Panel icon={<FaFolder className="text-violet-600" />} title="Relations">
          <TextField label="Category ID" value={form.category} onChange={(value) => updateField("category", value)} placeholder="CourseCategory ObjectId" />
          <NumberField label="Total Classes" value={form.total_classes} onChange={(value) => updateField("total_classes", value)} />
        </Panel>
        <Panel icon={<FaImage className="text-orange-500" />} title="Media">
          <TextField label="Thumbnail ID" value={form.thumbnail} onChange={(value) => updateField("thumbnail", value)} placeholder="Storage ObjectId" />
        </Panel>
      </aside>
    </div>
  );
}

function ClassFields({ form, errors, notesList, slugEdited, setSlugEdited, updateField }: SharedFieldProps & { form: ClassFormState; notesList: string[] }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-5">
        <Panel icon={<FaBookOpen className="text-blue-600" />} title="Class Details">
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label="Title" value={form.title} error={errors.title} onChange={(value) => {
              updateField("title", value);
              if (!slugEdited) updateField("slug", slugify(value));
            }} className="md:col-span-2" />
            <SlugField value={form.slug} error={errors.slug} onChange={(value) => {
              setSlugEdited(true);
              updateField("slug", slugify(value));
            }} />
            <StatusField value={form.status} onChange={(value) => updateField("status", value)} />
            <TextAreaField label="Content" value={form.content} error={errors.content} onChange={(value) => updateField("content", value)} rows={12} className="md:col-span-2" />
          </div>
        </Panel>
      </div>
      <aside className="space-y-5">
        <Panel icon={<FaGraduationCap className="text-emerald-600" />} title="Course Link">
          <TextField label="Course ID" value={form.course_id} error={errors.course_id} onChange={(value) => updateField("course_id", value)} placeholder="Course ObjectId" />
          <TextField label="Ad ID" value={form.ad} onChange={(value) => updateField("ad", value)} placeholder="Ad ObjectId" />
        </Panel>
        <Panel icon={<FaPlayCircle className="text-orange-500" />} title="Media & Notes">
          <TextField label="Video ID" value={form.video} onChange={(value) => updateField("video", value)} placeholder="Storage ObjectId" />
          <TextField label="Note IDs" value={form.notes} onChange={(value) => updateField("notes", value)} placeholder="comma,separated,storage,ids" />
          {notesList.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {notesList.map((note) => (
                <span key={note} className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">{note}</span>
              ))}
            </div>
          )}
        </Panel>
        <Panel icon={<FaCheckCircle className="text-emerald-600" />} title="Engagement">
          <NumberField label="Total Bookmarks" value={form.total_bookmarks} onChange={(value) => updateField("total_bookmarks", value)} />
          <NumberField label="Total Comments" value={form.total_comments} onChange={(value) => updateField("total_comments", value)} />
          <ToggleField label="Allow comments" checked={form.allow_comments} onChange={(value) => updateField("allow_comments", value)} />
          <ToggleField label="Show comments" checked={form.show_comments} onChange={(value) => updateField("show_comments", value)} />
        </Panel>
      </aside>
    </div>
  );
}

function CategoryFields({ form, errors, slugEdited, setSlugEdited, updateField }: SharedFieldProps & { form: CategoryFormState }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Panel icon={<FaFolder className="text-violet-600" />} title="Category Details">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="Name" value={form.name} error={errors.name} onChange={(value) => {
            updateField("name", value);
            if (!slugEdited) updateField("slug", slugify(value));
          }} className="md:col-span-2" />
          <SlugField value={form.slug} error={errors.slug} onChange={(value) => {
            setSlugEdited(true);
            updateField("slug", slugify(value));
          }} />
          <StatusField value={form.status} onChange={(value) => updateField("status", value)} />
        </div>
      </Panel>
      <Panel icon={<FaFileAlt className="text-blue-600" />} title="Counters">
        <NumberField label="Total Courses" value={form.total_courses} onChange={(value) => updateField("total_courses", value)} />
        <NumberField label="Total Classes" value={form.total_classes} onChange={(value) => updateField("total_classes", value)} />
      </Panel>
    </div>
  );
}

function Panel({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
        {icon} {title}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function TextField({ label, value, onChange, error, placeholder, className = "" }: { label: string; value: string; onChange: (value: string) => void; error?: string; placeholder?: string; className?: string }) {
  return (
    <label className={className}>
      <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">{label}</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500 ${error ? "border-rose-500" : "border-gray-300"}`} />
      {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
    </label>
  );
}

function SlugField({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  return (
    <label>
      <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Slug</span>
      <div className="relative">
        <FaLink className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={value} onChange={(event) => onChange(event.target.value)} className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 ${error ? "border-rose-500" : "border-gray-300"}`} placeholder="url-safe-slug" />
      </div>
      {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
    </label>
  );
}

function StatusField({ value, onChange }: { value: Status; onChange: (value: Status) => void }) {
  return (
    <label>
      <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Status</span>
      <select value={value} onChange={(event) => onChange(event.target.value as Status)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500">
        <option value="draft">Draft</option>
        <option value="public">Public</option>
        <option value="private">Private</option>
      </select>
    </label>
  );
}

function TextAreaField({ label, value, onChange, error, rows = 3, className = "" }: { label: string; value: string; onChange: (value: string) => void; error?: string; rows?: number; className?: string }) {
  return (
    <label className={className}>
      <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">{label}</span>
      <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={rows} className={`w-full rounded-lg border px-3 py-2 text-sm leading-6 outline-none focus:border-blue-500 ${error ? "border-rose-500" : "border-gray-300"}`} />
      {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
    </label>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label>
      <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">{label}</span>
      <input type="number" min="0" value={value} onChange={(event) => onChange(toNumber(event.target.value))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500" />
    </label>
  );
}

function ToggleField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-gray-200 p-3 text-sm">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 cursor-pointer" />
    </label>
  );
}
