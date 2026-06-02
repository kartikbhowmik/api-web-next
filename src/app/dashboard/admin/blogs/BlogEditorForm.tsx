"use client";

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaAd,
  FaArrowLeft,
  FaBold,
  FaCheck,
  FaCheckCircle,
  FaChevronDown,
  FaEye,
  FaHeading,
  FaImage,
  FaInfoCircle,
  FaItalic,
  FaLink,
  FaListOl,
  FaListUl,
  FaPlayCircle,
  FaPlus,
  FaSave,
  FaSearch,
  FaSpinner,
  FaTags,
  FaTimes,
  FaTrash,
  FaUnderline,
  FaUserCircle,
} from "react-icons/fa";

type BlogStatus = "public" | "private" | "draft";
type RelationOption = { id: string; name: string; slug?: string; email?: string; total_blogs?: number; status?: string; avatar_url?: string };
type MediaType = "thumbnail" | "video" | "ad";
type MediaAsset = {
  id: string;
  name: string;
  category?: string;
  key?: string;
  url?: string;
  yt_vdo_source?: string;
  provider?: string;
  link?: string;
  status?: string;
  image?: { id: string; name: string; key?: string; url?: string } | null;
};
type SlugCheck = { state: "idle" | "checking" | "success" | "error"; message: string };
type PaginationState = { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean };
type SubmitState = "idle" | "saving" | "success";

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
  tags: string[];
  allow_comments: boolean;
  show_comments: boolean;
  status: BlogStatus;
};


type ApiBlogData = Partial<Omit<BlogFormState, "thumbnail" | "video" | "ad" | "author" | "category" | "tags">> & {
  thumbnail?: MediaAsset | string | null;
  video?: MediaAsset | string | null;
  ad?: MediaAsset | string | null;
  author?: RelationOption | string | null;
  category?: RelationOption | null;
  tags?: RelationOption[];
};

type BlogEditorFormProps = {
  mode: "create" | "edit";
  initialValues?: Partial<Omit<BlogFormState, "tags"> & { tags: string | string[] }>;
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
  tags: [],
  allow_comments: true,
  show_comments: true,
  status: "draft",
};

const mediaConfig: Record<MediaType, { title: string; description: string; icon: typeof FaImage; empty: string; endpoint: string; accent: string }> = {
  thumbnail: {
    title: "Thumbnail",
    description: "Select a 16:9 blog cover from storage.",
    icon: FaImage,
    empty: "Select thumbnail",
    endpoint: "/api/v1/admin/blogs/media?type=thumbnail",
    accent: "orange",
  },
  video: {
    title: "YouTube video",
    description: "Attach an existing YouTube video record.",
    icon: FaPlayCircle,
    empty: "Select video",
    endpoint: "/api/v1/admin/blogs/media?type=video",
    accent: "rose",
  },
  ad: {
    title: "Advertisement",
    description: "Attach a promotional ad placement.",
    icon: FaAd,
    empty: "Select ad",
    endpoint: "/api/v1/admin/blogs/media?type=ad",
    accent: "emerald",
  },
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeInitialValues(initialValues?: BlogEditorFormProps["initialValues"]): Partial<BlogFormState> {
  if (!initialValues) return {};
  const tags = Array.isArray(initialValues.tags)
    ? initialValues.tags
    : (initialValues.tags ?? "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);
  return { ...initialValues, tags };
}

function assetTitle(asset?: MediaAsset) {
  if (!asset) return "";
  return asset.name || asset.yt_vdo_source || asset.key || asset.link || asset.id;
}

function getYoutubeVideoId(value?: string) {
  const trimmed = value?.trim();
  if (!trimmed) return "";

  try {
    const url = new URL(trimmed);
    if (url.hostname.includes("youtu.be")) return url.pathname.split("/").filter(Boolean)[0] ?? "";
    if (url.pathname.startsWith("/embed/")) return url.pathname.split("/").filter(Boolean)[1] ?? "";
    return url.searchParams.get("v") ?? trimmed;
  } catch {
    return trimmed;
  }
}

function getYoutubeEmbedUrl(value?: string) {
  const videoId = getYoutubeVideoId(value);
  return videoId ? `https://www.youtube.com/embed/${encodeURIComponent(videoId)}` : "";
}

function getAssetVideoSource(asset?: MediaAsset) {
  return asset?.yt_vdo_source || asset?.url || asset?.key || asset?.name || "";
}

function getAssetImageUrl(type: MediaType, asset?: MediaAsset) {
  return type === "ad" ? asset?.image?.url : asset?.url;
}

function getMediaShellClass(type: MediaType) {
  return type === "ad" ? "aspect-square" : "aspect-video";
}

// Disables server-side rendering for this component
const TiptapEditor = dynamic(() => import('@/components/admin/TiptapEditor'), {
  ssr: false,
})

export default function BlogEditorForm({ mode, initialValues, entityId }: BlogEditorFormProps) {
  const router = useRouter();
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [form, setForm] = useState<BlogFormState>({ ...defaultValues, ...normalizeInitialValues(initialValues) });
  const [slugEdited, setSlugEdited] = useState(Boolean(initialValues?.slug));
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [apiError, setApiError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof BlogFormState, string>>>({});
  const [slugCheck, setSlugCheck] = useState<SlugCheck>({ state: "idle", message: "" });
  const [author, setAuthor] = useState<RelationOption | null>(null);
  const [categories, setCategories] = useState<RelationOption[]>([]);
  const [tags, setTags] = useState<RelationOption[]>([]);
  const [tagSearch, setTagSearch] = useState("");
  const [selectedTags, setSelectedTags] = useState<RelationOption[]>([]);
  const [selectedMedia, setSelectedMedia] = useState<Partial<Record<MediaType, MediaAsset>>>({});
  const [mediaModal, setMediaModal] = useState<MediaType | null>(null);
  const [mediaItems, setMediaItems] = useState<MediaAsset[]>([]);
  const [mediaSearch, setMediaSearch] = useState("");
  const [mediaPage, setMediaPage] = useState(1);
  const [mediaPagination, setMediaPagination] = useState<PaginationState>({ page: 1, limit: 12, total: 0, totalPages: 1, hasNextPage: false, hasPrevPage: false });
  const [mediaLoading, setMediaLoading] = useState(false);
  const [lookupsLoading, setLookupsLoading] = useState(true);
  const [blogLoading, setBlogLoading] = useState(mode === "edit" && Boolean(entityId) && !initialValues);
  const initialTagIdsRef = useRef(form.tags);

  const selectedTagIds = useMemo(() => selectedTags.map((tag) => tag.id), [selectedTags]);
  const filteredTagSuggestions = useMemo(() => {
    const query = tagSearch.trim().toLowerCase();
    return tags
      .filter((tag) => !selectedTagIds.includes(tag.id))
      .filter((tag) => !query || tag.name.toLowerCase().includes(query) || (tag.slug ?? "").toLowerCase().includes(query))
      .slice(0, 6);
  }, [selectedTagIds, tagSearch, tags]);

  useEffect(() => {
    let active = true;
    async function loadLookups() {
      setLookupsLoading(true);
      try {
        const [meResponse, categoriesResponse, tagsResponse] = await Promise.all([
          fetch("/api/v1/admin/blogs/me"),
          fetch("/api/v1/admin/blogs/category"),
          fetch("/api/v1/admin/blogs/tags"),
        ]);
        const [mePayload, categoriesPayload, tagsPayload] = await Promise.all([
          meResponse.json().catch(() => ({})),
          categoriesResponse.json().catch(() => ({})),
          tagsResponse.json().catch(() => ({})),
        ]);
        if (!active) return;
        if (meResponse.ok && mePayload.data) {
          setAuthor(mePayload.data);
          setForm((prev) => ({ ...prev, author: prev.author || mePayload.data.id }));
        }
        if (categoriesResponse.ok) setCategories(categoriesPayload.data ?? []);
        if (tagsResponse.ok) {
          const apiTags: RelationOption[] = tagsPayload.data ?? [];
          setTags(apiTags);
          setSelectedTags((prev) => {
            if (prev.length) return prev;
            return initialTagIdsRef.current.map((id) => apiTags.find((tag) => tag.id === id) ?? { id, name: id });
          });
        }
      } catch {
        if (active) setApiError("Unable to load author, categories, or tags. Please refresh and try again.");
      } finally {
        if (active) setLookupsLoading(false);
      }
    }
    loadLookups();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setForm((prev) => ({ ...prev, tags: selectedTagIds }));
    setErrors((prev) => ({ ...prev, tags: undefined }));
  }, [selectedTagIds]);

  useEffect(() => {
    if (!mediaModal) return;
    const activeModal = mediaModal;
    let active = true;
    async function loadMedia() {
      const config = mediaConfig[activeModal];
      setMediaLoading(true);
      try {
        const response = await fetch(`${config.endpoint}&search=${encodeURIComponent(mediaSearch)}&page=${mediaPage}&limit=${mediaPagination.limit}`);
        const payload = await response.json().catch(() => ({}));
        if (!active) return;
        if (!response.ok) {
          setMediaItems([]);
          setMediaPagination((prev) => ({ ...prev, page: mediaPage, total: 0, totalPages: 1, hasNextPage: false, hasPrevPage: mediaPage > 1 }));
          setApiError(payload.message ?? `Unable to load ${config.title.toLowerCase()} options.`);
          return;
        }
        setMediaItems(payload.data ?? []);
        setMediaPagination(payload.pagination ?? { page: mediaPage, limit: mediaPagination.limit, total: payload.data?.length ?? 0, totalPages: 1, hasNextPage: false, hasPrevPage: mediaPage > 1 });
      } catch {
        if (active) setApiError(`Unable to load ${config.title.toLowerCase()} options.`);
      } finally {
        if (active) setMediaLoading(false);
      }
    }
    const timeout = window.setTimeout(loadMedia, 180);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [mediaModal, mediaPage, mediaPagination.limit, mediaSearch]);

  const updateField = <Key extends keyof BlogFormState>(key: Key, value: BlogFormState[Key]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    if (key === "slug") setSlugCheck({ state: "idle", message: "" });
  };

  const applyBlogData = (blog: ApiBlogData) => {
    const nextTags = Array.isArray(blog.tags) ? blog.tags : [];
    const thumbnail = blog.thumbnail && typeof blog.thumbnail === "object" ? blog.thumbnail : undefined;
    const video = blog.video && typeof blog.video === "object" ? blog.video : undefined;
    const ad = blog.ad && typeof blog.ad === "object" ? blog.ad : undefined;
    const nextAuthor = blog.author && typeof blog.author === "object" ? blog.author : null;

    setForm((prev) => ({
      ...prev,
      title: blog.title ?? prev.title,
      slug: blog.slug ?? prev.slug,
      description: blog.description ?? prev.description,
      meta_description: blog.meta_description ?? prev.meta_description,
      thumbnail: thumbnail?.id ?? (typeof blog.thumbnail === "string" ? blog.thumbnail : prev.thumbnail),
      video: video?.id ?? (typeof blog.video === "string" ? blog.video : prev.video),
      content: blog.content ?? prev.content,
      content_navigator: blog.content_navigator ?? prev.content_navigator,
      ad: ad?.id ?? (typeof blog.ad === "string" ? blog.ad : prev.ad),
      author: nextAuthor?.id ?? (typeof blog.author === "string" ? blog.author : prev.author),
      category: blog.category && typeof blog.category === "object" ? blog.category.id : prev.category,
      tags: nextTags.map((tag) => tag.id),
      allow_comments: blog.allow_comments ?? prev.allow_comments,
      show_comments: blog.show_comments ?? prev.show_comments,
      status: blog.status ?? prev.status,
    }));
    if (nextAuthor) setAuthor(nextAuthor);
    setSelectedTags(nextTags);
    setSelectedMedia({ thumbnail, video, ad });
    setSlugEdited(Boolean(blog.slug));
  };

  useEffect(() => {
    if (initialValues) {
      const normalized = normalizeInitialValues(initialValues);
      setForm((prev) => ({ ...prev, ...normalized }));
    }
  }, [initialValues]);


  useEffect(() => {
    if (mode !== "edit" || !entityId || initialValues) return;
    let active = true;

    async function loadBlog() {
      setBlogLoading(true);
      setApiError(null);
      try {
        const response = await fetch(`/api/v1/admin/blogs/${entityId}`);
        const payload = await response.json().catch(() => ({}));
        if (!active) return;

        if (!response.ok || !payload.data) {
          setApiError(payload.message ?? "Unable to load this blog for editing.");
          return;
        }

        applyBlogData(payload.data);
      } catch {
        if (active) setApiError("Unable to load this blog for editing.");
      } finally {
        if (active) setBlogLoading(false);
      }
    }

    loadBlog();
    return () => {
      active = false;
    };
  }, [entityId, initialValues, mode]);

  const validate = () => {
    const nextErrors: Partial<Record<keyof BlogFormState, string>> = {};
    if (!form.title.trim()) nextErrors.title = "Title is required.";
    if (form.title.trim().length > 140) nextErrors.title = "Title must be 140 characters or less.";
    if (!form.slug.trim()) nextErrors.slug = "Slug is required.";
    if (form.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) nextErrors.slug = "Use lowercase letters, numbers, and hyphens.";
    if (!form.description.trim()) nextErrors.description = "Description is required.";
    if (!form.meta_description.trim()) nextErrors.meta_description = "Meta description is required.";
    if (!form.author.trim()) nextErrors.author = "Author could not be resolved from your session.";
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

  const addTag = (tag: RelationOption) => {
    setSelectedTags((prev) => (prev.some((item) => item.id === tag.id) ? prev : [...prev, tag]));
    setTagSearch("");
  };

  const removeTag = (tagId: string) => setSelectedTags((prev) => prev.filter((tag) => tag.id !== tagId));

  const handleTagTyping = (value: string) => {
    if (/[,\n]/.test(value)) {
      const parts = value.split(/[,\n]/).map((item) => item.trim()).filter(Boolean);
      parts.forEach((part) => {
        const found = tags.find((tag) => tag.name.toLowerCase() === part.toLowerCase() || tag.slug?.toLowerCase() === slugify(part));
        if (found) addTag(found);
      });
      setTagSearch("");
      return;
    }
    setTagSearch(value);
  };

  const checkSlug = async () => {
    const slug = form.slug.trim();
    if (!slug) {
      setErrors((prev) => ({ ...prev, slug: "Slug is required before checking." }));
      return;
    }
    setSlugCheck({ state: "checking", message: "Checking slug availability..." });
    try {
      const params = new URLSearchParams({ slug });
      if (mode === "edit" && entityId) params.set("excludeId", entityId);
      const response = await fetch(`/api/v1/admin/blogs/slug?${params.toString()}`);
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.available) {
        setSlugCheck({ state: "error", message: payload.message ?? "This slug is already in use." });
        setErrors((prev) => ({ ...prev, slug: payload.message ?? "This slug is already in use." }));
        return;
      }
      setErrors((prev) => ({ ...prev, slug: undefined }));
      setSlugCheck({ state: "success", message: payload.message ?? "Slug is available." });
    } catch {
      setSlugCheck({ state: "error", message: "Unable to check slug right now." });
    }
  };

  const runEditorCommand = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    updateField("content", editorRef.current?.innerHTML ?? "");
  };

  const setEditorLink = () => {
    const url = window.prompt("Paste URL", "https://");
    if (!url?.trim()) return;
    runEditorCommand("createLink", url.trim());
  };

  const selectMedia = (type: MediaType, asset: MediaAsset) => {
    setSelectedMedia((prev) => ({ ...prev, [type]: asset }));
    updateField(type, asset.id);
    setMediaModal(null);
    setMediaSearch("");
    setMediaPage(1);
  };

  const clearMedia = (type: MediaType) => {
    setSelectedMedia((prev) => ({ ...prev, [type]: undefined }));
    updateField(type, "");
  };

  const saveBlog = async () => {
    if (!validate()) return;
    setSubmitState("saving");
    setApiError(null);
    try {
      const response = await fetch(mode === "create" ? "/api/v1/admin/blogs" : `/api/v1/admin/blogs/${entityId}`, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrors(normalizeApiErrors(payload.errors));
        setApiError(payload.message ?? "Unable to save blog.");
        setSubmitState("idle");
        return;
      }
      setSubmitState("success");
      router.refresh();
      window.setTimeout(() => router.push("/dashboard/admin/blogs"), 1600);
    } catch {
      setApiError("Network error while saving blog. Please try again.");
      setSubmitState("idle");
    }
  };

  const renderMediaPicker = (type: MediaType) => {
    const config = mediaConfig[type];
    const Icon = config.icon;
    const selected = selectedMedia[type];
    const title = assetTitle(selected);
    const imageUrl = getAssetImageUrl(type, selected);
    const embedUrl = type === "video" ? getYoutubeEmbedUrl(getAssetVideoSource(selected)) : "";
    const shellClass = getMediaShellClass(type);

    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-500">{config.title}</p>
            <p className="text-xs text-gray-400">{config.description}</p>
          </div>
          {form[type] && <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">ID saved</span>}
        </div>
        {form[type] ? (
          <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm">
            <div className={`${shellClass} w-full`}>
              {embedUrl ? (
                <iframe src={embedUrl} title={title || "Selected YouTube video"} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
              ) : imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt={title || config.title} className={`h-full w-full ${type === "ad" ? "object-contain" : "object-cover"}`} />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-900 to-slate-700 text-white">
                  <Icon className="text-3xl" />
                  <span className="max-w-[85%] truncate text-sm font-semibold">{type === "video" ? getYoutubeVideoId(getAssetVideoSource(selected)) || title || form[type] : title || form[type]}</span>
                </div>
              )}
            </div>
            <button type="button" onClick={() => clearMedia(type)} className="absolute right-3 top-3 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/95 text-slate-700 shadow-lg transition hover:bg-rose-600 hover:text-white" aria-label={`Remove ${config.title}`}>
              <FaTimes />
            </button>
            <button type="button" onClick={() => { setMediaModal(type); setMediaPage(1); }} className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-800 shadow transition hover:bg-blue-600 hover:text-white">
              Change
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => { setMediaModal(type); setMediaPage(1); }} className={`group flex ${shellClass} w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 bg-gradient-to-br from-slate-50 to-white text-slate-500 transition hover:-translate-y-0.5 hover:border-blue-400 hover:text-blue-600 hover:shadow-lg`}>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-xl shadow-sm transition group-hover:scale-105 group-hover:bg-blue-600 group-hover:text-white">
              <FaPlus />
            </span>
            <span className="text-sm font-bold">{config.empty}</span>
          </button>
        )}
      </div>
    );
  };

  return (
    <section className="space-y-5 p-2 sm:p-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link href="/dashboard/admin/blogs" className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600">
            <FaArrowLeft /> Back to blogs
          </Link>
          <h1 className="text-2xl font-bold text-gray-950">{mode === "create" ? "Create Blog" : "Edit Blog"}</h1>
          <p className="mt-1 text-sm text-gray-500">Create SEO-ready content with API-driven authors, taxonomy, media, and slug checks.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={form.slug ? `/blog/${form.slug}` : "/blogs"} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-blue-500 hover:text-blue-600">
            <FaEye /> Preview
          </Link>
          <button type="button" onClick={saveBlog} disabled={submitState === "saving" || blogLoading} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-75">
            {submitState === "saving" ? <FaSpinner className="animate-spin" /> : <FaSave />}
            Save
          </button>
        </div>
      </div>

      {blogLoading && (
        <div className="flex items-center gap-2 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
          <FaSpinner className="animate-spin" /> Loading blog content and selected media...
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <FaInfoCircle className="text-blue-600" /> Core Details
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="md:col-span-2">
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Title</span>
                <input value={form.title} onChange={(event) => { const title = event.target.value; updateField("title", title); if (!slugEdited) updateField("slug", slugify(title)); }} className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-blue-500 ${errors.title ? "border-rose-500" : "border-gray-300"}`} placeholder="Enter blog title" />
                {errors.title && <span className="mt-1 block text-xs text-rose-600">{errors.title}</span>}
              </label>

              <label>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Slug</span>
                <div className="flex gap-2">
                  <div className="relative min-w-0 flex-1">
                    <FaLink className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input value={form.slug} onChange={(event) => { setSlugEdited(true); updateField("slug", slugify(event.target.value)); }} className={`w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 ${errors.slug ? "border-rose-500" : "border-gray-300"}`} placeholder="blog-post-slug" />
                  </div>
                  <button type="button" onClick={checkSlug} disabled={slugCheck.state === "checking"} className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-600 hover:text-white disabled:cursor-wait disabled:opacity-70">
                    {slugCheck.state === "checking" ? <FaSpinner className="animate-spin" /> : <FaCheck />} Check
                  </button>
                </div>
                {errors.slug && <span className="mt-1 block text-xs text-rose-600">{errors.slug}</span>}
                {slugCheck.message && <span className={`mt-1 block text-xs font-semibold ${slugCheck.state === "success" ? "text-emerald-600" : slugCheck.state === "error" ? "text-rose-600" : "text-gray-500"}`}>{slugCheck.message}</span>}
              </label>

              <label>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Status</span>
                <select value={form.status} onChange={(event) => updateField("status", event.target.value as BlogStatus)} className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500">
                  <option value="draft">Draft</option>
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                </select>
              </label>

              <label className="md:col-span-2">
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Description</span>
                <textarea value={form.description} onChange={(event) => updateField("description", event.target.value)} rows={3} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-blue-500 ${errors.description ? "border-rose-500" : "border-gray-300"}`} placeholder="Short reader-facing summary" />
                {errors.description && <span className="mt-1 block text-xs text-rose-600">{errors.description}</span>}
              </label>

              <label className="md:col-span-2">
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Meta Description</span>
                <textarea value={form.meta_description} onChange={(event) => updateField("meta_description", event.target.value)} rows={3} className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-blue-500 ${errors.meta_description ? "border-rose-500" : "border-gray-300"}`} placeholder="SEO description" />
                {errors.meta_description && <span className="mt-1 block text-xs text-rose-600">{errors.meta_description}</span>}
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <FaListUl className="text-emerald-600" /> Content
            </div>
            
            <h1 className="text-2xl font-bold mb-4">My Text Editor</h1>
            <TiptapEditor />

            <div className="space-y-4">
              <label>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Content Navigator</span>
                <input value={form.content_navigator} onChange={(event) => updateField("content_navigator", event.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500" placeholder="Introduction, Exam Pattern, Strategy" />
              </label>
              <div>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Content Editor</span>
                <div className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${errors.content ? "border-rose-500" : "border-gray-300"}`}>
                  <div className="flex flex-wrap gap-2 border-b border-slate-200 bg-slate-50 p-2">
                    <button type="button" onClick={() => runEditorCommand("bold")} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600" aria-label="Bold"><FaBold /></button>
                    <button type="button" onClick={() => runEditorCommand("italic")} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600" aria-label="Italic"><FaItalic /></button>
                    <button type="button" onClick={() => runEditorCommand("underline")} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600" aria-label="Underline"><FaUnderline /></button>
                    <button type="button" onClick={() => runEditorCommand("insertUnorderedList")} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600" aria-label="Bullet list"><FaListUl /></button>
                    <button type="button" onClick={() => runEditorCommand("insertOrderedList")} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600" aria-label="Numbered list"><FaListOl /></button>
                    <button type="button" onClick={() => runEditorCommand("formatBlock", "h2")} className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600"><FaHeading /> H2</button>
                    <button type="button" onClick={() => runEditorCommand("formatBlock", "p")} className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600">Paragraph</button>
                    <button type="button" onClick={setEditorLink} className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600"><FaLink /> Link</button>
                  </div>
                  <div ref={editorRef} contentEditable suppressContentEditableWarning onInput={(event) => updateField("content", event.currentTarget.innerHTML)} dangerouslySetInnerHTML={{ __html: form.content }} className="min-h-[360px] w-full px-4 py-3 text-sm leading-7 text-slate-800 outline-none prose-headings:font-bold empty:before:text-slate-400" />
                </div>
                {errors.content && <span className="mt-1 block text-xs text-rose-600">{errors.content}</span>}
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <FaSearch className="text-violet-600" /> Relations
            </div>
            <div className="space-y-4">
              <div>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Author</span>
                <div className={`rounded-2xl border bg-gradient-to-br from-slate-50 to-white p-4 ${errors.author ? "border-rose-500" : "border-slate-200"}`}>
                  <div className="flex items-center gap-3">
                    {author?.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={author.avatar_url} alt={author.name || "Author"} className="h-12 w-12 rounded-2xl object-cover shadow-sm ring-2 ring-blue-100" />
                    ) : (
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-600 text-xl text-white shadow-sm"><FaUserCircle /></span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-950">{author?.name ?? (lookupsLoading ? "Loading author..." : "Session author unavailable")}</p>
                      <p className="truncate text-xs text-slate-500">{author?.email ?? "Author ID will be saved by the API"}</p>
                    </div>
                  </div>
                </div>
                {errors.author && <span className="mt-1 block text-xs text-rose-600">{errors.author}</span>}
              </div>

              <label>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Category</span>
                <div className="relative">
                  <select value={form.category} onChange={(event) => updateField("category", event.target.value)} className="w-full appearance-none rounded-xl border border-gray-300 bg-white px-3 py-2.5 pr-9 text-sm outline-none focus:border-blue-500">
                    <option value="">Select category</option>
                    {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                  <FaChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
                </div>
              </label>

              <div>
                <span className="mb-1 block text-xs font-semibold uppercase text-gray-500">Tags</span>
                <div className="rounded-2xl border border-slate-200 p-2 focus-within:border-blue-500">
                  <div className="flex flex-wrap gap-2">
                    {selectedTags.map((tag) => (
                      <span key={tag.id} className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">
                        {tag.name}
                        <button type="button" onClick={() => removeTag(tag.id)} className="cursor-pointer text-violet-500 hover:text-rose-600" aria-label={`Remove ${tag.name}`}><FaTimes /></button>
                      </span>
                    ))}
                    <div className="relative min-w-[180px] flex-1">
                      <FaTags className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input value={tagSearch} onChange={(event) => handleTagTyping(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); if (filteredTagSuggestions[0]) addTag(filteredTagSuggestions[0]); } }} className="w-full rounded-lg py-1.5 pl-7 pr-2 text-sm outline-none" placeholder="Type tag, comma separated" />
                    </div>
                  </div>
                </div>
                {tagSearch && filteredTagSuggestions.length > 0 && (
                  <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                    {filteredTagSuggestions.map((tag) => (
                      <button key={tag.id} type="button" onClick={() => addTag(tag)} className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-sm hover:bg-violet-50">
                        <span className="font-semibold text-slate-800">{tag.name}</span>
                        <span className="text-xs text-slate-400">{tag.total_blogs ?? 0} blogs</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <FaImage className="text-orange-500" /> Media & Ads
            </div>
            <div className="space-y-5">
              {renderMediaPicker("thumbnail")}
              {renderMediaPicker("video")}
              {renderMediaPicker("ad")}
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
              <FaCheckCircle className="text-emerald-600" /> Comments
            </div>
            <div className="space-y-3">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-gray-200 p-3 text-sm">
                <span>Allow comments</span>
                <input type="checkbox" checked={form.allow_comments} onChange={(event) => updateField("allow_comments", event.target.checked)} className="h-4 w-4 cursor-pointer" />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-gray-200 p-3 text-sm">
                <span>Show comments</span>
                <input type="checkbox" checked={form.show_comments} onChange={(event) => updateField("show_comments", event.target.checked)} className="h-4 w-4 cursor-pointer" />
              </label>
            </div>
          </div>
        </aside>
      </div>

      {apiError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{apiError}</div>}

      {mediaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[88vh] w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-950">Choose {mediaConfig[mediaModal].title}</h2>
                <p className="text-sm text-slate-500">Search and select one record. The API stores only the selected ObjectId.</p>
              </div>
              <button type="button" onClick={() => setMediaModal(null)} className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100"><FaTimes /></button>
            </div>
            <div className="border-b border-slate-100 p-5">
              <div className="relative">
                <FaSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={mediaSearch} onChange={(event) => { setMediaSearch(event.target.value); setMediaPage(1); }} className="w-full rounded-2xl border border-slate-300 py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500" placeholder={`Search ${mediaConfig[mediaModal].title.toLowerCase()}...`} />
              </div>
            </div>
            <div className="max-h-[56vh] overflow-y-auto p-5">
              {mediaLoading ? (
                <div className="flex min-h-48 items-center justify-center text-sm font-semibold text-slate-500"><FaSpinner className="mr-2 animate-spin text-blue-600" /> Loading media...</div>
              ) : mediaItems.length ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {mediaItems.map((asset) => {
                    const imageUrl = getAssetImageUrl(mediaModal, asset);
                    const embedUrl = mediaModal === "video" ? getYoutubeEmbedUrl(getAssetVideoSource(asset)) : "";
                    const shellClass = getMediaShellClass(mediaModal);
                    return (
                      <button key={asset.id} type="button" onClick={() => selectMedia(mediaModal, asset)} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl">
                        <div className={`${shellClass} bg-slate-100`}>
                          {embedUrl ? (
                            <iframe src={embedUrl} title={assetTitle(asset) || "YouTube video preview"} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
                          ) : imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={imageUrl} alt={assetTitle(asset)} className={`h-full w-full ${mediaModal === "ad" ? "object-contain" : "object-cover"}`} />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500">
                              {mediaModal === "video" ? <FaPlayCircle className="text-3xl" /> : mediaModal === "ad" ? <FaAd className="text-3xl" /> : <FaImage className="text-3xl" />}
                              <span className="px-4 text-center text-xs font-semibold">{mediaModal === "video" ? getYoutubeVideoId(getAssetVideoSource(asset)) || "Video preview unavailable" : "Preview unavailable"}</span>
                            </div>
                          )}
                        </div>
                        <div className="p-3">
                          <p className="truncate text-sm font-bold text-slate-900">{assetTitle(asset)}</p>
                          <p className="mt-1 truncate text-xs text-slate-500">{asset.yt_vdo_source || asset.key || asset.link || asset.id}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 text-center text-slate-500">
                  <FaTrash className="mb-2 text-2xl" />
                  <p className="text-sm font-semibold">No records found.</p>
                  <p className="text-xs">Try another search keyword.</p>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-3 border-t border-slate-100 p-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-semibold">Page {mediaPagination.page} of {mediaPagination.totalPages} · {mediaPagination.total} records</span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setMediaPage((page) => Math.max(1, page - 1))} disabled={!mediaPagination.hasPrevPage || mediaLoading} className="cursor-pointer rounded-full border border-slate-200 px-4 py-2 font-bold text-slate-700 hover:border-blue-400 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
                <button type="button" onClick={() => setMediaPage((page) => page + 1)} disabled={!mediaPagination.hasNextPage || mediaLoading} className="cursor-pointer rounded-full border border-slate-200 px-4 py-2 font-bold text-slate-700 hover:border-blue-400 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40">Next</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {submitState !== "idle" && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-white/20 bg-white p-8 text-center shadow-2xl">
            {submitState === "saving" ? (
              <>
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-blue-50 text-blue-600"><FaSpinner className="animate-spin text-3xl" /></div>
                <h2 className="mt-5 text-2xl font-bold text-slate-950">Saving blog...</h2>
                <p className="mt-2 text-sm text-slate-500">Validating relations, storing ObjectIds, and publishing your changes.</p>
              </>
            ) : (
              <>
                <div className="mx-auto grid h-16 w-16 animate-pulse place-items-center rounded-full bg-emerald-50 text-emerald-600"><FaCheck className="text-3xl" /></div>
                <h2 className="mt-5 text-2xl font-bold text-slate-950">Blog saved successfully</h2>
                <p className="mt-2 text-sm text-slate-500">Redirecting you back to the blogs dashboard.</p>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
