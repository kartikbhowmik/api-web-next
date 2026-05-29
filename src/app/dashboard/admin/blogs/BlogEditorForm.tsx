"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaArrowLeft,
  FaCheck,
  FaCheckCircle,
  FaEye,
  FaImage,
  FaInfoCircle,
  FaLink,
  FaListUl,
  FaPlayCircle,
  FaSave,
  FaSearch,
  FaSpinner,
  FaTags,
  FaTimes,
} from "react-icons/fa";

type BlogStatus = "public" | "private" | "draft";

type BlogFormState = {
  title: string;
  slug: string;
  description: string;
  meta_description: string;
  thumbnail: string;
  video: string;
  content: string;
  content_navigator: string;
  ad: string;
  author: string;
  category: string;
  tags: string;
  allow_comments: boolean;
  show_comments: boolean;
  status: BlogStatus;
};

type BlogEditorFormProps = {
  mode: "create" | "edit";
  initialValues?: Partial<BlogFormState>;
  entityId?: string;
};

const defaultValues: BlogFormState = {
  title: "",
  slug: "",
  description: "",
  meta_description: "",
  thumbnail: "",
  video: "",
  content: "",
  content_navigator: "",
  ad: "",
  author: "",
  category: "",
  tags: "",
  allow_comments: true,
  show_comments: true,
  status: "draft",
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function BlogEditorForm({ mode, initialValues, entityId }: BlogEditorFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<BlogFormState>({ ...defaultValues, ...initialValues });
  const [slugEdited, setSlugEdited] = useState(Boolean(initialValues?.slug));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof BlogFormState, string>>>({});

  const tagList = useMemo(
    () =>
      form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    [form.tags],
  );

  const updateField = <Key extends keyof BlogFormState>(key: Key, value: BlogFormState[Key]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const nextErrors: Partial<Record<keyof BlogFormState, string>> = {};

    if (!form.title.trim()) nextErrors.title = "Title is required.";
    if (form.title.trim().length > 140) nextErrors.title = "Title must be 140 characters or less.";
    if (!form.slug.trim()) nextErrors.slug = "Slug is required.";
    if (form.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) nextErrors.slug = "Use lowercase letters, numbers, and hyphens.";
    if (!form.description.trim()) nextErrors.description = "Description is required.";
    if (!form.meta_description.trim()) nextErrors.meta_description = "Meta description is required.";
    if (!form.author.trim()) nextErrors.author = "Author id is required.";
    if (!form.content.trim()) nextErrors.content = "Content is required.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const normalizeApiErrors = (issues?: Array<{ field?: string; message?: string }>) => {
    return (issues ?? []).reduce<Partial<Record<keyof BlogFormState, string>>>((acc, issue) => {
      if (issue.field && issue.field in defaultValues) acc[issue.field as keyof BlogFormState] = issue.message ?? "Invalid value";
      return acc;
    }, {});
  };

  const buildPayload = () => ({
    ...form,
    tags: tagList,
  });

  const saveBlog = async () => {
    if (!validate()) return;

    setSaving(true);
    setApiError(null);
    try {
      const response = await fetch(mode === "create" ? "/api/v1/admin/blogs" : `/api/v1/admin/blogs/${entityId}`, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrors(normalizeApiErrors(payload.errors));
        setApiError(payload.message ?? "Unable to save blog.");
        return;
      }
      setToast(payload.message ?? (mode === "create" ? "Blog draft created successfully." : "Blog updated successfully."));
      router.refresh();
      window.setTimeout(() => setToast(null), 2800);
    } catch {
      setApiError("Network error while saving blog. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-5 p-2 sm:p-4">
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link href="/dashboard/admin/blogs" className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600">
            <FaArrowLeft /> Back to blogs
          </Link>
          <h1 className="text-2xl font-bold text-gray-950">{mode === "create" ? "Create Blog" : "Edit Blog"}</h1>
          <p className="mt-1 text-sm text-gray-500">Fields follow the Blog model so this page can connect cleanly to create and update APIs.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={form.slug ? `/blog/${form.slug}` : "/blogs"} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-blue-500 hover:text-blue-600">
            <FaEye /> Preview
          </Link>
          <button
            type="button"
            onClick={saveBlog}
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-75"
          >
            {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
            {saving ? "Saving..." : mode === "create" ? "Create Blog" : "Save Changes"}
          </button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <FaInfoCircle className="text-blue-600" /> Core Details
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="md:col-span-2">
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Title</span>
                <input
                  value={form.title}
                  onChange={(event) => {
                    const title = event.target.value;
                    updateField("title", title);
                    if (!slugEdited) updateField("slug", slugify(title));
                  }}
                  className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500 ${errors.title ? "border-rose-500" : "border-gray-300"}`}
                  placeholder="Enter blog title"
                />
                {errors.title && <span className="mt-1 block text-xs text-rose-600">{errors.title}</span>}
              </label>

              <label>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Slug</span>
                <div className="relative">
                  <FaLink className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={form.slug}
                    onChange={(event) => {
                      setSlugEdited(true);
                      updateField("slug", slugify(event.target.value));
                    }}
                    className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 ${errors.slug ? "border-rose-500" : "border-gray-300"}`}
                    placeholder="blog-post-slug"
                  />
                </div>
                {errors.slug && <span className="mt-1 block text-xs text-rose-600">{errors.slug}</span>}
              </label>

              <label>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Status</span>
                <select value={form.status} onChange={(event) => updateField("status", event.target.value as BlogStatus)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500">
                  <option value="draft">Draft</option>
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                </select>
              </label>

              <label className="md:col-span-2">
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Description</span>
                <textarea
                  value={form.description}
                  onChange={(event) => updateField("description", event.target.value)}
                  rows={3}
                  className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500 ${errors.description ? "border-rose-500" : "border-gray-300"}`}
                  placeholder="Short reader-facing summary"
                />
                {errors.description && <span className="mt-1 block text-xs text-rose-600">{errors.description}</span>}
              </label>

              <label className="md:col-span-2">
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Meta Description</span>
                <textarea
                  value={form.meta_description}
                  onChange={(event) => updateField("meta_description", event.target.value)}
                  rows={3}
                  className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500 ${errors.meta_description ? "border-rose-500" : "border-gray-300"}`}
                  placeholder="SEO description"
                />
                {errors.meta_description && <span className="mt-1 block text-xs text-rose-600">{errors.meta_description}</span>}
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <FaListUl className="text-emerald-600" /> Content
            </div>
            <div className="space-y-4">
              <label>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Content Navigator</span>
                <input
                  value={form.content_navigator}
                  onChange={(event) => updateField("content_navigator", event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  placeholder="Introduction, Exam Pattern, Strategy"
                />
              </label>
              <label>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Content</span>
                <textarea
                  value={form.content}
                  onChange={(event) => updateField("content", event.target.value)}
                  rows={14}
                  className={`w-full rounded-lg border px-3 py-2 text-sm leading-6 outline-none focus:border-blue-500 ${errors.content ? "border-rose-500" : "border-gray-300"}`}
                  placeholder="Write the blog content here. HTML or rich-text output can be stored in this field."
                />
                {errors.content && <span className="mt-1 block text-xs text-rose-600">{errors.content}</span>}
              </label>
            </div>
          </div>
        </div>

        <aside className="space-y-5">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <FaSearch className="text-violet-600" /> Relations
            </div>
            <div className="space-y-4">
              <label>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Author ID</span>
                <input value={form.author} onChange={(event) => updateField("author", event.target.value)} className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500 ${errors.author ? "border-rose-500" : "border-gray-300"}`} placeholder="User ObjectId" />
                {errors.author && <span className="mt-1 block text-xs text-rose-600">{errors.author}</span>}
              </label>
              <label>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Category ID</span>
                <input value={form.category} onChange={(event) => updateField("category", event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500" placeholder="BlogCategory ObjectId" />
              </label>
              <label>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Tag IDs</span>
                <div className="relative">
                  <FaTags className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={form.tags} onChange={(event) => updateField("tags", event.target.value)} className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500" placeholder="comma,separated,ids" />
                </div>
              </label>
              {tagList.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tagList.map((tag) => (
                    <span key={tag} className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <FaImage className="text-orange-500" /> Media & Ads
            </div>
            <div className="space-y-4">
              <input value={form.thumbnail} onChange={(event) => updateField("thumbnail", event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500" placeholder="Thumbnail Storage ObjectId" />
              <div className="relative">
                <FaPlayCircle className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={form.video} onChange={(event) => updateField("video", event.target.value)} className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500" placeholder="Video Storage ObjectId" />
              </div>
              <input value={form.ad} onChange={(event) => updateField("ad", event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500" placeholder="Ad ObjectId" />
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <FaCheckCircle className="text-emerald-600" /> Comments
            </div>
            <div className="space-y-3">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-gray-200 p-3 text-sm">
                <span>Allow comments</span>
                <input type="checkbox" checked={form.allow_comments} onChange={(event) => updateField("allow_comments", event.target.checked)} className="h-4 w-4 cursor-pointer" />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-gray-200 p-3 text-sm">
                <span>Show comments</span>
                <input type="checkbox" checked={form.show_comments} onChange={(event) => updateField("show_comments", event.target.checked)} className="h-4 w-4 cursor-pointer" />
              </label>
            </div>
          </div>
        </aside>
      </div>

      {apiError && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{apiError}</div>}

      {saving && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 p-4 backdrop-blur-sm">
          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-5 py-4 text-sm font-semibold text-gray-800 shadow-2xl">
            <FaSpinner className="animate-spin text-blue-600" /> Saving blog...
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed right-4 top-4 z-[60] flex max-w-sm items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-lg">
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
