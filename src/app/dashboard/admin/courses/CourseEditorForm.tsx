"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaArrowLeft,
  FaBookOpen,
  FaCheck,
  FaCheckCircle,
  FaChevronDown,
  FaEye,
  FaFileAlt,
  FaFolder,
  FaGraduationCap,
  FaImage,
  FaInfoCircle,
  FaLink,
  FaPlayCircle,
  FaPlus,
  FaSave,
  FaSearch,
  FaSpinner,
  FaVolumeUp,
  FaTimes,
} from "react-icons/fa";

export type CourseEditorKind = "course" | "class" | "category";

type Status = "public" | "private" | "draft" | "trash";
type RelationOption = { id: string; name: string; slug?: string; status?: string };
type MediaAsset = { id: string; name: string; key?: string; url?: string; yt_vdo_source?: string; provider?: string; category?: string };
type SlugCheck = { state: "idle" | "checking" | "success" | "error"; message: string };
type PaginationState = { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean };
type SubmitState = "idle" | "saving" | "success";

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


function normalizeRelationOption(item: Record<string, unknown>): RelationOption {
  return { id: String(item.id ?? item._id ?? ""), name: String(item.name ?? "Untitled category"), slug: item.slug ? String(item.slug) : undefined, status: item.status ? String(item.status) : undefined };
}

function normalizeMediaAsset(item: Record<string, unknown>): MediaAsset {
  return { id: String(item.id ?? item._id ?? ""), name: String(item.name ?? item.key ?? "Untitled thumbnail"), key: item.key ? String(item.key) : undefined, url: item.url ? String(item.url) : undefined, yt_vdo_source: item.yt_vdo_source ? String(item.yt_vdo_source) : undefined, provider: item.provider ? String(item.provider) : undefined, category: item.category ? String(item.category) : undefined };
}

function assetTitle(asset?: MediaAsset) {
  return asset?.name || asset?.key || asset?.id || "";
}

function getAssetImageUrl(asset?: MediaAsset) {
  return asset?.url;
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

function normalizeInitialValues(initialValues?: CourseEditorFormProps["initialValues"]) {
  if (!initialValues) return undefined;
  const next = { ...initialValues } as Record<string, unknown>;
  for (const key of ["thumbnail", "category", "video", "course_id", "ad"] as const) {
    const value = next[key];
    if (value && typeof value === "object") next[key] = String((value as Record<string, unknown>).id ?? (value as Record<string, unknown>)._id ?? "");
  }
  return next as CourseEditorFormProps["initialValues"];
}

export default function CourseEditorForm({ kind, mode, initialValues, entityId }: CourseEditorFormProps) {
  const router = useRouter();
  const defaultValues = kind === "course" ? courseDefaults : kind === "class" ? classDefaults : categoryDefaults;
  const normalizedInitialValues = normalizeInitialValues(initialValues);
  const [form, setForm] = useState({ ...defaultValues, ...normalizedInitialValues });
  const [slugEdited, setSlugEdited] = useState(Boolean(initialValues?.slug));
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const saving = submitState === "saving";
  const saved = submitState === "success";
  const [toast, setToast] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [slugCheck, setSlugCheck] = useState<SlugCheck>({ state: "idle", message: "" });
  const [categories, setCategories] = useState<RelationOption[]>([]);
  const [lookupsLoading, setLookupsLoading] = useState(kind === "course");
  const [selectedThumbnail, setSelectedThumbnail] = useState<MediaAsset | undefined>(() => {
    const thumbnail = initialValues?.thumbnail as unknown;
    return thumbnail && typeof thumbnail === "object" ? normalizeMediaAsset(thumbnail as Record<string, unknown>) : undefined;
  });
  const [mediaModal, setMediaModal] = useState(false);
  const [mediaItems, setMediaItems] = useState<MediaAsset[]>([]);
  const [mediaSearch, setMediaSearch] = useState("");
  const [mediaPage, setMediaPage] = useState(1);
  const [mediaPagination, setMediaPagination] = useState<PaginationState>({ page: 1, limit: 12, total: 0, totalPages: 1, hasNextPage: false, hasPrevPage: false });
  const [mediaLoading, setMediaLoading] = useState(false);
  const title = titles[kind];


  useEffect(() => {
    if (kind !== "course") return;
    let active = true;
    async function loadCategories() {
      setLookupsLoading(true);
      try {
        const response = await fetch("/api/v1/admin/course-categories?limit=100&status=all");
        const payload = await response.json().catch(() => ({}));
        if (active && response.ok) setCategories((payload.data ?? []).map(normalizeRelationOption));
        if (active && !response.ok) setApiError(payload.message ?? "Unable to load course categories.");
      } catch {
        if (active) setApiError("Unable to load course categories. Please refresh and try again.");
      } finally {
        if (active) setLookupsLoading(false);
      }
    }
    loadCategories();
    return () => { active = false; };
  }, [kind]);

  useEffect(() => {
    if (!mediaModal) return;
    let active = true;
    async function loadMedia() {
      setMediaLoading(true);
      try {
        const response = await fetch(`/api/v1/admin/blogs/media?type=thumbnail&search=${encodeURIComponent(mediaSearch)}&page=${mediaPage}&limit=${mediaPagination.limit}`);
        const payload = await response.json().catch(() => ({}));
        if (!active) return;
        if (!response.ok) {
          setMediaItems([]);
          setApiError(payload.message ?? "Unable to load thumbnail options.");
          return;
        }
        setMediaItems(payload.data ?? []);
        setMediaPagination(payload.pagination ?? { page: mediaPage, limit: mediaPagination.limit, total: payload.data?.length ?? 0, totalPages: 1, hasNextPage: false, hasPrevPage: mediaPage > 1 });
      } catch {
        if (active) setApiError("Unable to load thumbnail options.");
      } finally {
        if (active) setMediaLoading(false);
      }
    }
    const timeout = window.setTimeout(loadMedia, 180);
    return () => { active = false; window.clearTimeout(timeout); };
  }, [mediaModal, mediaPage, mediaPagination.limit, mediaSearch]);

  const checkSlug = async () => {
    const slug = String(form.slug ?? "").trim();
    if (!slug) { setErrors((prev) => ({ ...prev, slug: "Slug is required before checking." })); return; }
    setSlugCheck({ state: "checking", message: "Checking slug availability..." });
    try {
      const params = new URLSearchParams({ slug });
      if (mode === "edit" && entityId) params.set("excludeId", entityId);
      const response = await fetch(`/api/v1/admin/courses/slug?${params.toString()}`);
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.available) {
        const message = payload.message ?? "This slug is already in use.";
        setSlugCheck({ state: "error", message });
        setErrors((prev) => ({ ...prev, slug: message }));
        return;
      }
      setErrors((prev) => ({ ...prev, slug: undefined }));
      setSlugCheck({ state: "success", message: payload.message ?? "Slug is available." });
    } catch {
      setSlugCheck({ state: "error", message: "Unable to check slug right now." });
    }
  };

  const selectThumbnail = (asset: MediaAsset) => {
    setSelectedThumbnail(asset);
    updateField("thumbnail", asset.id);
    setMediaModal(false);
    setMediaSearch("");
    setMediaPage(1);
  };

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
    if (key === "slug") setSlugCheck({ state: "idle", message: "" });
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
    if (kind === "course" && "category" in form && !String(form.category).trim()) nextErrors.category = "Category is required.";
    if (kind === "course" && "thumbnail" in form && !String(form.thumbnail).trim()) nextErrors.thumbnail = "Thumbnail is required.";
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

    setSubmitState("saving");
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
        setSubmitState("idle");
        return;
      }
      const message = payload.message ?? `${title} ${mode === "create" ? "created" : "updated"} successfully.`;
      setSubmitState("success");
      setToast(message);
      playSuccessSound();
      window.sessionStorage.setItem("courses:toast", message);
      router.refresh();
      window.setTimeout(() => router.push(`/dashboard/admin/courses${kind === "category" ? "?tab=categories" : kind === "class" ? "?tab=classes" : ""}`), 1200);
    } catch {
      setApiError(`Network error while saving ${title.toLowerCase()}. Please try again.`);
      setSubmitState("idle");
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

      {kind === "course" && "name" in form && <CourseFields form={form as CourseFormState} errors={errors} slugEdited={slugEdited} setSlugEdited={setSlugEdited} updateField={updateField} checkSlug={checkSlug} slugCheck={slugCheck} categories={categories} lookupsLoading={lookupsLoading} selectedThumbnail={selectedThumbnail} openThumbnailPicker={() => { setMediaModal(true); setMediaPage(1); }} clearThumbnail={() => { setSelectedThumbnail(undefined); updateField("thumbnail", ""); }} />}
      {kind === "class" && "title" in form && <ClassFields form={form as ClassFormState} errors={errors} notesList={notesList} slugEdited={slugEdited} setSlugEdited={setSlugEdited} updateField={updateField} />}
      {kind === "category" && "name" in form && <CategoryFields form={form as CategoryFormState} errors={errors} slugEdited={slugEdited} setSlugEdited={setSlugEdited} updateField={updateField} />}


      {mediaModal && (
        <ThumbnailModal items={mediaItems} loading={mediaLoading} search={mediaSearch} setSearch={(value) => { setMediaSearch(value); setMediaPage(1); }} pagination={mediaPagination} setPage={setMediaPage} onSelect={selectThumbnail} onClose={() => setMediaModal(false)} />
      )}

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

function CourseFields({ form, errors, slugEdited, setSlugEdited, updateField, checkSlug, slugCheck, categories, lookupsLoading, selectedThumbnail, openThumbnailPicker, clearThumbnail }: SharedFieldProps & { form: CourseFormState; checkSlug: () => void; slugCheck: SlugCheck; categories: RelationOption[]; lookupsLoading: boolean; selectedThumbnail?: MediaAsset; openThumbnailPicker: () => void; clearThumbnail: () => void }) {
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
            }} onCheck={checkSlug} slugCheck={slugCheck} />
            <StatusField value={form.status} onChange={(value) => updateField("status", value)} />
            <TextAreaField label="Description" value={form.description} error={errors.description} onChange={(value) => updateField("description", value)} className="md:col-span-2" />
            <TextAreaField label="Meta Description" value={form.meta_description} error={errors.meta_description} onChange={(value) => updateField("meta_description", value)} className="md:col-span-2" />
          </div>
        </Panel>
      </div>
      <aside className="space-y-5">
        <Panel icon={<FaFolder className="text-violet-600" />} title="Relations">
          <CategorySelect value={form.category} categories={categories} loading={lookupsLoading} error={errors.category} onChange={(value) => updateField("category", value)} />
          <NumberField label="Total Classes" value={form.total_classes} onChange={(value) => updateField("total_classes", value)} />
        </Panel>
        <Panel icon={<FaImage className="text-orange-500" />} title="Media">
          <ThumbnailPicker selected={selectedThumbnail} value={form.thumbnail} error={errors.thumbnail} onOpen={openThumbnailPicker} onClear={clearThumbnail} />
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

function SlugField({ value, onChange, error, onCheck, slugCheck }: { value: string; onChange: (value: string) => void; error?: string; onCheck?: () => void; slugCheck?: SlugCheck }) {
  return (
    <label>
      <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Slug</span>
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <FaLink className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={value} onChange={(event) => onChange(event.target.value)} className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 ${error ? "border-rose-500" : "border-gray-300"}`} placeholder="url-safe-slug" />
        </div>
        {onCheck && <button type="button" onClick={onCheck} disabled={slugCheck?.state === "checking"} className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-600 hover:text-white disabled:cursor-wait disabled:opacity-70">{slugCheck?.state === "checking" ? <FaSpinner className="animate-spin" /> : <FaCheck />} Check</button>}
      </div>
      {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
      {slugCheck?.message && <span className={`mt-1 block text-xs font-semibold ${slugCheck.state === "success" ? "text-emerald-600" : slugCheck.state === "error" ? "text-rose-600" : "text-gray-500"}`}>{slugCheck.message}</span>}
    </label>
  );
}

function CategorySelect({ value, categories, loading, error, onChange }: { value: string; categories: RelationOption[]; loading: boolean; error?: string; onChange: (value: string) => void }) {
  return (
    <label>
      <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Category</span>
      <div className="relative">
        <select value={value} onChange={(event) => onChange(event.target.value)} disabled={loading} className={`w-full appearance-none rounded-lg border bg-white px-3 py-2 pr-9 text-sm outline-none focus:border-blue-500 disabled:cursor-wait disabled:bg-slate-50 ${error ? "border-rose-500" : "border-gray-300"}`}>
          <option value="">{loading ? "Loading categories..." : "Select category"}</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
        <FaChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
      </div>
      {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
    </label>
  );
}

function ThumbnailPicker({ selected, value, error, onOpen, onClear }: { selected?: MediaAsset; value: string; error?: string; onOpen: () => void; onClear: () => void }) {
  const imageUrl = getAssetImageUrl(selected);
  const title = assetTitle(selected) || value;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase text-gray-500">Thumbnail</p>
          <p className="text-xs text-gray-400">Select a 16:9 course cover from storage.</p>
        </div>
        {value && <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">ID saved</span>}
      </div>
      {value ? (
        <div className={`group relative overflow-hidden rounded-2xl border bg-slate-950 shadow-sm ${error ? "border-rose-500" : "border-slate-200"}`}>
          <div className="aspect-video w-full">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt={title || "Selected thumbnail"} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-900 to-slate-700 text-white">
                <FaImage className="text-3xl" />
                <span className="max-w-[85%] truncate text-sm font-semibold">{title}</span>
              </div>
            )}
          </div>
          <button type="button" onClick={onClear} className="absolute right-3 top-3 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/95 text-slate-700 shadow-lg transition hover:bg-rose-600 hover:text-white" aria-label="Remove thumbnail"><FaTimes /></button>
          <button type="button" onClick={onOpen} className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-800 shadow transition hover:bg-blue-600 hover:text-white">Change</button>
        </div>
      ) : (
        <button type="button" onClick={onOpen} className={`group flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed bg-gradient-to-br from-slate-50 to-white text-slate-500 transition hover:-translate-y-0.5 hover:border-blue-400 hover:text-blue-600 hover:shadow-lg ${error ? "border-rose-400" : "border-slate-300"}`}>
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-xl shadow-sm transition group-hover:scale-105 group-hover:bg-blue-600 group-hover:text-white"><FaPlus /></span>
          <span className="text-sm font-bold">Select thumbnail</span>
        </button>
      )}
      {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
    </div>
  );
}

function ThumbnailModal({ items, loading, search, setSearch, pagination, setPage, onSelect, onClose }: { items: MediaAsset[]; loading: boolean; search: string; setSearch: (value: string) => void; pagination: PaginationState; setPage: (updater: (page: number) => number) => void; onSelect: (asset: MediaAsset) => void; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="max-h-[88vh] w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 md:flex-row md:items-center md:justify-between">
          <div><h2 className="text-xl font-bold text-slate-950">Choose Thumbnail</h2><p className="text-sm text-slate-500">Search and select one record. The API stores only the selected ObjectId.</p></div>
          <button type="button" onClick={onClose} className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100"><FaTimes /></button>
        </div>
        <div className="border-b border-slate-100 p-5">
          <div className="relative"><FaSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} className="w-full rounded-2xl border border-slate-300 py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500" placeholder="Search thumbnail..." /></div>
        </div>
        <div className="max-h-[56vh] overflow-y-auto p-5">
          {loading ? <div className="flex min-h-48 items-center justify-center text-sm font-semibold text-slate-500"><FaSpinner className="mr-2 animate-spin text-blue-600" /> Loading media...</div> : items.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((asset) => (
                <button key={asset.id} type="button" onClick={() => onSelect(asset)} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl">
                  <div className="aspect-video bg-slate-100">{asset.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={asset.url} alt={assetTitle(asset)} className="h-full w-full object-cover" />
                  ) : <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500"><FaImage className="text-3xl" /><span className="px-4 text-center text-xs font-semibold">Preview unavailable</span></div>}</div>
                  <div className="p-3"><p className="truncate text-sm font-bold text-slate-900">{assetTitle(asset)}</p><p className="mt-1 truncate text-xs text-slate-500">{asset.key || asset.id}</p></div>
                </button>
              ))}
            </div>
          ) : <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 text-center text-slate-500"><FaImage className="mb-2 text-2xl" /><p className="text-sm font-semibold">No records found.</p><p className="text-xs">Try another search keyword.</p></div>}
        </div>
        <div className="flex flex-col gap-3 border-t border-slate-100 p-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-semibold">Page {pagination.page} of {pagination.totalPages} · {pagination.total} records</span>
          <div className="flex items-center gap-2"><button type="button" onClick={() => setPage((page) => Math.max(1, page - 1))} disabled={!pagination.hasPrevPage || loading} className="cursor-pointer rounded-full border border-slate-200 px-4 py-2 font-bold text-slate-700 hover:border-blue-400 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40">Previous</button><button type="button" onClick={() => setPage((page) => page + 1)} disabled={!pagination.hasNextPage || loading} className="cursor-pointer rounded-full border border-slate-200 px-4 py-2 font-bold text-slate-700 hover:border-blue-400 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40">Next</button></div>
        </div>
      </div>
    </div>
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
