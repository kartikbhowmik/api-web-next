"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { extractApiError } from "@/lib/api-client";
import {
  FaArrowLeft,
  FaArrowRight,
  FaBlog,
  FaBookmark,
  FaCheck,
  FaCheckCircle,
  FaCommentDots,
  FaEllipsisH,
  FaExclamationTriangle,
  FaEye,
  FaFileAlt,
  FaFolder,
  FaGlobeAsia,
  FaHeart,
  FaLayerGroup,
  FaLock,
  FaPlus,
  FaRegEdit,
  FaRegTrashAlt,
  FaSearch,
  FaSpinner,
  FaSync,
  FaTags,
  FaTimes,
  FaTrash,
} from "react-icons/fa";

type TabKey = "blogs" | "categories" | "tags";
type Status = "Public" | "Private" | "Draft" | "Trash";
type ApiStatus = "public" | "private" | "draft" | "trash";
type CardFilter = "Total" | Status;
type PillFilter = "All" | Status;
type OperationTone = "success" | "danger" | "warning";
type BulkAction = "public" | "private" | "draft" | "trash" | "delete";

type BlogRow = {
  id: string;
  title: string;
  slug: string;
  description: string;
  metaDescription: string;
  bookmarks: number;
  likes: number;
  comments: number;
  category: string;
  tags: string[];
  date: string;
  status: Status;
  allowComments: boolean;
  showComments: boolean;
};

type TaxonomyRow = {
  id: string;
  name: string;
  slug: string;
  totalBlogs: number;
  date: string;
  status: Status;
};

type ConfirmAction = {
  title: string;
  message: string;
  confirmText: string;
  requiredValue?: string;
  helperText?: string;
  tone: "warning" | "danger" | "success";
  onConfirm: () => void;
};

type ToastItem = {
  id: number;
  message: string;
  tone: OperationTone;
};

const tabs = [
  { key: "blogs" as const, label: "Blogs", icon: FaBlog, activeClass: "border-blue-600 text-blue-600" },
  { key: "categories" as const, label: "Categories", icon: FaFolder, activeClass: "border-emerald-600 text-emerald-600" },
  { key: "tags" as const, label: "Tags", icon: FaTags, activeClass: "border-violet-600 text-violet-600" },
];

const cards: CardFilter[] = ["Total", "Public", "Private", "Draft", "Trash"];
const pills: PillFilter[] = ["All", "Public", "Private", "Draft", "Trash"];
const validTabs = new Set<TabKey>(tabs.map((tab) => tab.key));

const statusToApiStatus: Record<Status, ApiStatus> = {
  Public: "public",
  Private: "private",
  Draft: "draft",
  Trash: "trash",
};

const apiStatusToStatus: Record<ApiStatus, Status> = {
  public: "Public",
  private: "Private",
  draft: "Draft",
  trash: "Trash",
};

type BlogCategoryApiData = {
  id: string;
  name: string;
  slug: string;
  status: ApiStatus;
  total_blogs: number;
  createdAt: string;
  updatedAt?: string;
};

type BlogCategoryListResponse = {
  success: boolean;
  message: string;
  data: BlogCategoryApiData[];
};

type BlogCategoryMutationResponse = {
  success: boolean;
  message: string;
  data?: BlogCategoryApiData;
};


type BlogApiData = {
  id: string;
  title: string;
  slug: string;
  description: string;
  meta_description: string;
  category: { id: string; name: string; slug: string } | null;
  tags: Array<{ id: string; name: string; slug: string } | null>;
  total_bookmarks: number;
  total_likes: number;
  total_comments: number;
  allow_comments: boolean;
  show_comments: boolean;
  status: ApiStatus;
  createdAt: string;
  updatedAt?: string;
};

type BlogListResponse = {
  success: boolean;
  message: string;
  data: BlogApiData[];
};

type BlogMutationResponse = {
  success: boolean;
  message: string;
  data?: BlogApiData;
};

type BlogTagListResponse = BlogCategoryListResponse;
type BlogTagMutationResponse = BlogCategoryMutationResponse;

function mapBlogToRow(blog: BlogApiData): BlogRow {
  return {
    id: blog.id,
    title: blog.title,
    slug: blog.slug,
    description: blog.description,
    metaDescription: blog.meta_description,
    bookmarks: blog.total_bookmarks,
    likes: blog.total_likes,
    comments: blog.total_comments,
    category: blog.category?.name || "Uncategorized",
    tags: blog.tags.map((tag) => tag?.name || tag?.slug || "").filter(Boolean),
    date: blog.createdAt,
    status: apiStatusToStatus[blog.status],
    allowComments: blog.allow_comments,
    showComments: blog.show_comments,
  };
}

function mapBlogCategoryToTaxonomy(category: BlogCategoryApiData): TaxonomyRow {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    status: apiStatusToStatus[category.status],
    totalBlogs: category.total_blogs,
    date: category.createdAt,
  };
}

const cardStyles: Record<CardFilter, { icon: typeof FaBlog; color: string; soft: string; border: string; text: string }> = {
  Total: { icon: FaLayerGroup, color: "bg-slate-900", soft: "bg-slate-50", border: "border-slate-200", text: "text-slate-900" },
  Public: { icon: FaGlobeAsia, color: "bg-emerald-600", soft: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700" },
  Private: { icon: FaLock, color: "bg-indigo-600", soft: "bg-indigo-50", border: "border-indigo-200", text: "text-indigo-700" },
  Draft: { icon: FaFileAlt, color: "bg-amber-500", soft: "bg-amber-50", border: "border-amber-200", text: "text-amber-700" },
  Trash: { icon: FaTrash, color: "bg-rose-600", soft: "bg-rose-50", border: "border-rose-200", text: "text-rose-700" },
};

const statusColor: Record<Status, string> = {
  Public: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Private: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  Draft: "bg-amber-50 text-amber-700 ring-amber-200",
  Trash: "bg-rose-50 text-rose-700 ring-rose-200",
};

function formatRelativeDate(value: string) {
  const date = new Date(value);
  const now = new Date();

  if (Number.isNaN(date.getTime())) return value;

  const diffSeconds = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));
  if (diffSeconds < 30) return "now";
  if (diffSeconds < 60) return `${diffSeconds}s ago`;

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays === 7) return "1w ago";

  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function LoadingRows() {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="h-14 animate-pulse rounded-lg bg-slate-100" />
      ))}
    </div>
  );
}

function CardValueSkeleton() {
  return <span className="inline-flex h-9 w-16 animate-pulse rounded-xl bg-gradient-to-r from-slate-100 via-slate-200 to-slate-100" aria-label="Loading value" />;
}

function EmptyTableState({ title, description, icon: Icon }: { title: string; description: string; icon: typeof FaBlog }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center py-12 text-center">
      <div className="relative mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-blue-50 to-violet-50 text-2xl text-blue-600 ring-1 ring-blue-100">
        <Icon />
        <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-white text-xs text-slate-400 shadow-sm ring-1 ring-slate-200">0</span>
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

export default function BlogsAdminPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab") as TabKey | null;
  const activeTab = tabParam && validTabs.has(tabParam) ? tabParam : "blogs";
  const [loadedTabs, setLoadedTabs] = useState<Set<TabKey>>(() => new Set([activeTab]));
  const [tabLoading, setTabLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [cardFilter, setCardFilter] = useState<CardFilter>("Total");
  const [pillFilter, setPillFilter] = useState<PillFilter>("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [blogs, setBlogs] = useState<BlogRow[]>([]);
  const [categories, setCategories] = useState<TaxonomyRow[]>([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(activeTab === "categories");
  const [blogsLoaded, setBlogsLoaded] = useState(false);
  const [blogLoading, setBlogLoading] = useState(activeTab === "blogs");
  const [tagsLoaded, setTagsLoaded] = useState(false);
  const [tagLoading, setTagLoading] = useState(activeTab === "tags");
  const [tags, setTags] = useState<TaxonomyRow[]>([]);
  const [activeBlog, setActiveBlog] = useState<BlogRow | null>(null);
  const [activeTaxonomy, setActiveTaxonomy] = useState<TaxonomyRow | null>(null);
  const [taxonomyModal, setTaxonomyModal] = useState<{ tab: "categories" | "tags"; id: string | null; name: string; slug: string; status: Status } | null>(null);
  const [taxonomyErrors, setTaxonomyErrors] = useState<{ name?: string; slug?: string }>({});
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [confirmInput, setConfirmInput] = useState("");
  const [processing, setProcessing] = useState<{ label: string; tone: OperationTone; done?: boolean } | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [perPage, setPerPage] = useState(20);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

  const taxonomyRows = activeTab === "categories" ? categories : tags;
  const rows: Array<BlogRow | TaxonomyRow> = activeTab === "blogs" ? blogs : taxonomyRows;

  const pushToast = useCallback((message: string, tone: OperationTone = "success") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), 2800);
  }, []);

  const playDoneSound = useCallback(() => {
    void (async () => {
      try {
        const response = await fetch(`/api/v1/s3/get-file?key=${encodeURIComponent("public/development/done.mp3")}`);
        if (!response.ok) return;
        const data = (await response.json()) as { url?: string };
        if (!data.url) return;
        const audio = new Audio(data.url);
        audio.volume = 0.45;
        await audio.play();
      } catch {
        // Browsers can block audio or S3 can be unavailable; the success UI should still complete.
      }
    })();
  }, []);

  const loadBlogs = useCallback(
    async ({ showLoader = true, successMessage }: { showLoader?: boolean; successMessage?: string } = {}) => {
      if (showLoader) setBlogLoading(true);

      try {
        const response = await axios.get<BlogListResponse>("/api/v1/admin/blogs");

        setBlogs(response.data.data.map(mapBlogToRow));
        setBlogsLoaded(true);
        if (successMessage) pushToast(successMessage);
      } catch (error) {
        const apiError = extractApiError(error);
        pushToast(apiError.message, "danger");
      } finally {
        if (showLoader) setBlogLoading(false);
      }
    },
    [pushToast],
  );

  const loadTags = useCallback(
    async ({ showLoader = true, successMessage }: { showLoader?: boolean; successMessage?: string } = {}) => {
      if (showLoader) setTagLoading(true);

      try {
        const response = await axios.get<BlogTagListResponse>("/api/v1/admin/blogs/tags");

        setTags(response.data.data.map(mapBlogCategoryToTaxonomy));
        setTagsLoaded(true);
        if (successMessage) pushToast(successMessage);
      } catch (error) {
        const apiError = extractApiError(error);
        pushToast(apiError.message, "danger");
      } finally {
        if (showLoader) setTagLoading(false);
      }
    },
    [pushToast],
  );

  const loadCategories = useCallback(
    async ({ showLoader = true, successMessage }: { showLoader?: boolean; successMessage?: string } = {}) => {
      if (showLoader) setCategoryLoading(true);

      try {
        const response = await axios.get<BlogCategoryListResponse>("/api/v1/admin/blogs/category");

        setCategories(response.data.data.map(mapBlogCategoryToTaxonomy));
        setCategoriesLoaded(true);
        if (successMessage) pushToast(successMessage);
      } catch (error) {
        const apiError = extractApiError(error);
        pushToast(apiError.message, "danger");
      } finally {
        if (showLoader) setCategoryLoading(false);
      }
    },
    [pushToast],
  );

  useEffect(() => {
    if (activeTab === "blogs" && !blogsLoaded) {
      void loadBlogs();
    }

    if (activeTab === "categories" && !categoriesLoaded) {
      void loadCategories();
    }

    if (activeTab === "tags" && !tagsLoaded) {
      void loadTags();
    }
  }, [activeTab, blogsLoaded, categoriesLoaded, loadBlogs, loadCategories, loadTags, tagsLoaded]);

  const resetFilters = () => {
    setSearch("");
    setCardFilter("Total");
    setPillFilter("All");
    setPage(1);
    setOpenMenuId(null);
    setSelectedIds(new Set());
  };

  const refresh = async () => {
    setRefreshing(true);
    resetFilters();

    if (activeTab === "blogs") {
      await loadBlogs({ showLoader: false, successMessage: "Blogs refreshed successfully." });
      setRefreshing(false);
      return;
    }

    if (activeTab === "categories") {
      await loadCategories({ showLoader: false, successMessage: "Categories refreshed successfully." });
      setRefreshing(false);
      return;
    }

    await loadTags({ showLoader: false, successMessage: "Tags refreshed successfully." });
    setRefreshing(false);
  };

  const switchTab = (tab: TabKey) => {
    setPerPage(20);
    resetFilters();
    const params = new URLSearchParams(searchParams.toString());
    if (tab === "blogs") params.delete("tab");
    else params.set("tab", tab);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    if (loadedTabs.has(tab)) return;

    setTabLoading(true);
    window.setTimeout(() => {
      setLoadedTabs((prev) => new Set(prev).add(tab));
      setTabLoading(false);
    }, 550);
  };

  const applySearchToken = (value: string) => {
    setSearch(value);
    setCardFilter("Total");
    setPillFilter("All");
    setPage(1);
  };

  const validateTaxonomyForm = () => {
    if (!taxonomyModal) return false;
    const errors: { name?: string; slug?: string } = {};
    const trimmedName = taxonomyModal.name.trim();
    const trimmedSlug = taxonomyModal.slug.trim();
    const taxonomyList = taxonomyModal.tab === "categories" ? categories : tags;

    if (!trimmedName) errors.name = "Name is required.";
    if (trimmedName.length > 60) errors.name = "Name must be 60 characters or less.";
    if (!trimmedSlug) errors.slug = "Slug is required.";
    if (trimmedSlug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trimmedSlug)) errors.slug = "Slug must be lowercase with hyphens only.";
    if (trimmedSlug.length > 80) errors.slug = "Slug must be 80 characters or less.";
    if (taxonomyList.some((item) => item.slug.toLowerCase() === trimmedSlug.toLowerCase() && item.id !== taxonomyModal.id)) errors.slug = "Slug already exists.";

    setTaxonomyErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const saveTaxonomy = async () => {
    if (!taxonomyModal || !validateTaxonomyForm()) return;
    const cleanName = taxonomyModal.name.trim();
    const cleanSlug = taxonomyModal.slug.trim();
    const itemName = taxonomyModal.tab === "categories" ? "Category" : "Tag";
    const isEdit = Boolean(taxonomyModal.id);

    if (taxonomyModal.tab === "categories") {
      setProcessing({ label: `${isEdit ? "Updating" : "Creating"} category...`, tone: "success" });

      try {
        const payload = {
          name: cleanName,
          slug: cleanSlug,
          status: statusToApiStatus[taxonomyModal.status],
        };
        const response = taxonomyModal.id
          ? await axios.put<BlogCategoryMutationResponse>(`/api/v1/admin/blogs/category/${taxonomyModal.id}`, payload)
          : await axios.post<BlogCategoryMutationResponse>("/api/v1/admin/blogs/category", payload);
        const savedCategory = response.data.data;

        if (savedCategory) {
          const savedRow = mapBlogCategoryToTaxonomy(savedCategory);

          setCategories((prev) => (isEdit ? prev.map((item) => (item.id === savedRow.id ? savedRow : item)) : [savedRow, ...prev]));
          setActiveTaxonomy((prev) => (prev?.id === savedRow.id ? savedRow : prev));
        }

        setTaxonomyModal(null);
        setTaxonomyErrors({});
        pushToast(response.data.message || `Category ${isEdit ? "updated" : "created"} successfully.`);
        finishProcessing(`Category ${isEdit ? "updated" : "created"}`, "success");
      } catch (error) {
        const apiError = extractApiError(error);
        const nextErrors: { name?: string; slug?: string } = {};

        apiError.errors.forEach((item) => {
          if (item.field === "name" || item.field === "slug") {
            nextErrors[item.field] = item.message;
          }
        });

        setTaxonomyErrors(nextErrors);
        pushToast(apiError.message, "danger");
        setProcessing(null);
      } finally {
        setProcessing((prev) => (prev?.done ? prev : null));
      }

      return;
    }

    setProcessing({ label: `${isEdit ? "Updating" : "Creating"} ${itemName.toLowerCase()}...`, tone: "success" });

    try {
      const payload = {
        name: cleanName,
        slug: cleanSlug,
        status: statusToApiStatus[taxonomyModal.status],
      };
      const response = taxonomyModal.id
        ? await axios.put<BlogTagMutationResponse>(`/api/v1/admin/blogs/tags/${taxonomyModal.id}`, payload)
        : await axios.post<BlogTagMutationResponse>("/api/v1/admin/blogs/tags", payload);
      const savedTag = response.data.data;

      if (savedTag) {
        const savedRow = mapBlogCategoryToTaxonomy(savedTag);

        setTags((prev) => (isEdit ? prev.map((item) => (item.id === savedRow.id ? savedRow : item)) : [savedRow, ...prev]));
        setActiveTaxonomy((prev) => (prev?.id === savedRow.id ? savedRow : prev));
      }

      setTaxonomyModal(null);
      setTaxonomyErrors({});
      pushToast(response.data.message || `${itemName} ${isEdit ? "updated" : "created"} successfully.`);
      finishProcessing(`${itemName} ${isEdit ? "updated" : "created"}`, "success");
    } catch (error) {
      const apiError = extractApiError(error);
      const nextErrors: { name?: string; slug?: string } = {};

      apiError.errors.forEach((item) => {
        if (item.field === "name" || item.field === "slug") {
          nextErrors[item.field] = item.message;
        }
      });

      setTaxonomyErrors(nextErrors);
      pushToast(apiError.message, "danger");
      setProcessing(null);
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const updateTaxonomyStatus = async (tab: "categories" | "tags", itemId: string, status: Status) => {
    const itemName = tab === "categories" ? "category" : "tag";
    const endpoint = tab === "categories" ? `/api/v1/admin/blogs/category/${itemId}` : `/api/v1/admin/blogs/tags/${itemId}`;

    setProcessing({ label: `Changing ${itemName} to ${status.toLowerCase()}...`, tone: status === "Trash" ? "warning" : "success" });

    try {
      const response = await axios.patch<BlogCategoryMutationResponse | BlogTagMutationResponse>(endpoint, {
        status: statusToApiStatus[status],
      });
      const updatedTaxonomy = response.data.data;

      if (updatedTaxonomy) {
        const updatedRow = mapBlogCategoryToTaxonomy(updatedTaxonomy);

        if (tab === "categories") {
          setCategories((prev) => prev.map((item) => (item.id === updatedRow.id ? updatedRow : item)));
        } else {
          setTags((prev) => prev.map((item) => (item.id === updatedRow.id ? updatedRow : item)));
        }

        setActiveTaxonomy((prev) => (prev?.id === updatedRow.id ? updatedRow : prev));
      }

      const tone = status === "Trash" ? "warning" : "success";
      pushToast(response.data.message || `${itemName[0].toUpperCase()}${itemName.slice(1)} changed to ${status.toLowerCase()} successfully.`, tone);
      finishProcessing(`${itemName[0].toUpperCase()}${itemName.slice(1)} status updated`, tone);
    } catch (error) {
      const apiError = extractApiError(error);
      pushToast(apiError.message, "danger");
      setProcessing(null);
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const deleteTaxonomy = async (tab: "categories" | "tags", itemId: string) => {
    const itemName = tab === "categories" ? "category" : "tag";
    const endpoint = tab === "categories" ? `/api/v1/admin/blogs/category/${itemId}` : `/api/v1/admin/blogs/tags/${itemId}`;

    setProcessing({ label: `Deleting ${itemName}...`, tone: "danger" });

    try {
      const response = await axios.delete<{ success: boolean; message: string }>(endpoint);

      if (tab === "categories") {
        setCategories((prev) => prev.filter((item) => item.id !== itemId));
      } else {
        setTags((prev) => prev.filter((item) => item.id !== itemId));
      }

      setActiveTaxonomy((prev) => (prev?.id === itemId ? null : prev));
      setSelectedIds((prev) => { const next = new Set(prev); next.delete(itemId); return next; });
      pushToast(response.data.message || `${itemName[0].toUpperCase()}${itemName.slice(1)} deleted successfully.`, "danger");
      finishProcessing(`${itemName[0].toUpperCase()}${itemName.slice(1)} deleted`, "danger");
    } catch (error) {
      const apiError = extractApiError(error);
      pushToast(apiError.message, "danger");
      setProcessing(null);
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const finishProcessing = (label: string, tone: OperationTone = "success") => {
    playDoneSound();
    setProcessing({ label, tone, done: true });
    window.setTimeout(() => setProcessing(null), 1100);
  };

  const updateBlogStatus = async (blogId: string, status: Status) => {
    setProcessing({ label: `Changing blog to ${status.toLowerCase()}...`, tone: status === "Trash" ? "warning" : "success" });

    try {
      const response = await axios.patch<BlogMutationResponse>(`/api/v1/admin/blogs/${blogId}`, {
        status: statusToApiStatus[status],
      });
      const updatedBlog = response.data.data;

      if (updatedBlog) {
        const updatedRow = mapBlogToRow(updatedBlog);

        setBlogs((prev) => prev.map((item) => (item.id === updatedRow.id ? updatedRow : item)));
        setActiveBlog((prev) => (prev?.id === updatedRow.id ? updatedRow : prev));
      }

      const tone = status === "Trash" ? "warning" : "success";
      pushToast(response.data.message || `Blog changed to ${status.toLowerCase()} successfully.`, tone);
      finishProcessing("Blog status updated", tone);
    } catch (error) {
      const apiError = extractApiError(error);
      pushToast(apiError.message, "danger");
    } finally {
      // completion state is handled on success; failures clear the modal immediately
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const deleteBlog = async (blogId: string) => {
    setProcessing({ label: "Deleting blog...", tone: "danger" });

    try {
      const response = await axios.delete<{ success: boolean; message: string }>(`/api/v1/admin/blogs/${blogId}`);

      setBlogs((prev) => prev.filter((item) => item.id !== blogId));
      setActiveBlog((prev) => (prev?.id === blogId ? null : prev));
      pushToast(response.data.message || "Blog deleted successfully.", "danger");
      setSelectedIds((prev) => { const next = new Set(prev); next.delete(blogId); return next; });
      finishProcessing("Blog deleted", "danger");
    } catch (error) {
      const apiError = extractApiError(error);
      pushToast(apiError.message, "danger");
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const runBulkAction = async (action: BulkAction) => {
    const ids = [...selectedIds];
    if (!ids.length) return;
    const isDelete = action === "delete";
    const tone: OperationTone = isDelete ? "danger" : action === "trash" ? "warning" : "success";
    const resourceLabel = activeTab === "blogs" ? "post" : activeTab === "categories" ? "category" : "tag";
    const endpoint = activeTab === "blogs" ? "/api/v1/admin/blogs/bulk" : activeTab === "categories" ? "/api/v1/admin/blogs/category/bulk" : "/api/v1/admin/blogs/tags/bulk";

    setProcessing({ label: isDelete ? `Deleting selected ${resourceLabel}s...` : `Updating selected ${resourceLabel}s to ${action}...`, tone });

    try {
      const response = await axios.post<{ success: boolean; message: string; ids: string[]; status?: ApiStatus }>(endpoint, {
        ids,
        action: isDelete ? "delete" : "status",
        status: isDelete ? undefined : action,
      });

      if (activeTab === "blogs") {
        if (isDelete) {
          setBlogs((prev) => prev.filter((item) => !ids.includes(item.id)));
          setActiveBlog((prev) => (prev && ids.includes(prev.id) ? null : prev));
        } else {
          const nextStatus = apiStatusToStatus[action as ApiStatus];
          setBlogs((prev) => prev.map((item) => (ids.includes(item.id) ? { ...item, status: nextStatus } : item)));
          setActiveBlog((prev) => (prev && ids.includes(prev.id) ? { ...prev, status: nextStatus } : prev));
        }
      } else {
        const updateRows = (items: TaxonomyRow[]) => {
          if (isDelete) return items.filter((item) => !ids.includes(item.id));
          const nextStatus = apiStatusToStatus[action as ApiStatus];
          return items.map((item) => (ids.includes(item.id) ? { ...item, status: nextStatus } : item));
        };

        if (activeTab === "categories") setCategories(updateRows);
        else setTags(updateRows);
        setActiveTaxonomy((prev) => {
          if (!prev || !ids.includes(prev.id)) return prev;
          if (isDelete) return null;
          return { ...prev, status: apiStatusToStatus[action as ApiStatus] };
        });
      }

      setSelectedIds(new Set());
      pushToast(response.data.message || "Bulk action completed successfully.", tone);
      finishProcessing("Done", tone);
    } catch (error) {
      const apiError = extractApiError(error);
      pushToast(apiError.message, "danger");
      setProcessing(null);
    }
  };

  const openBulkConfirm = (action: BulkAction) => {
    const count = selectedIds.size;
    if (!count) return;
    const label = action[0].toUpperCase() + action.slice(1);
    const requiredValue = action === "delete" ? "delete" : action === "trash" ? "trash" : "confirm";
    const singular = activeTab === "blogs" ? "post" : activeTab === "categories" ? "category" : "tag";
    const plural = count === 1 ? singular : activeTab === "categories" ? "categories" : `${singular}s`;
    const message = action === "delete"
      ? `Do you really want to delete ${count} selected ${plural} permanently? This cannot be undone.`
      : action === "trash"
        ? `Do you really want to make ${count} selected ${plural} trash? They will be hidden from public users.`
        : `Do you really want to make ${count} selected ${plural} ${action}?`;

    setConfirmInput("");
    setConfirmAction({
      title: `${label} selected ${plural}`,
      message,
      confirmText: label,
      requiredValue,
      helperText: `Type "${requiredValue}" to enable this action.`,
      tone: action === "delete" ? "danger" : action === "trash" ? "warning" : "success",
      onConfirm: () => { void runBulkAction(action); },
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (activeTab === "blogs") {
      return blogs.filter((row) => {
        const matchCard = cardFilter === "Total" || row.status === cardFilter;
        const matchPill = pillFilter === "All" || row.status === pillFilter;
        const searchBlob = [row.title, row.slug, row.category, row.tags.join(" "), row.status, row.date].join(" ").toLowerCase();

        return matchCard && matchPill && (q === "" || searchBlob.includes(q));
      });
    }

    return taxonomyRows.filter((row) => {
      const matchCard = cardFilter === "Total" || row.status === cardFilter;
      const matchPill = pillFilter === "All" || row.status === pillFilter;
      const searchBlob = [row.name, row.slug, row.status, row.date].join(" ").toLowerCase();

      return matchCard && matchPill && (q === "" || searchBlob.includes(q));
    });
  }, [activeTab, blogs, cardFilter, pillFilter, search, taxonomyRows]);

  const counts = useMemo(
    () => ({
      Total: rows.length,
      Public: rows.filter((row) => row.status === "Public").length,
      Private: rows.filter((row) => row.status === "Private").length,
      Draft: rows.filter((row) => row.status === "Draft").length,
      Trash: rows.filter((row) => row.status === "Trash").length,
    }),
    [rows],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * perPage, safePage * perPage);
  const pageButtons = Array.from({ length: totalPages }, (_, index) => index + 1);
  const rowPageOptions = [20, 40, 60, 80, 100].filter((option) => option === 20 || filtered.length > option - 20);
  const selectedVisibleCount = paginated.filter((row) => selectedIds.has(row.id)).length;
  const allVisibleSelected = paginated.length > 0 && selectedVisibleCount === paginated.length;
  const activeDataLoading = tabLoading || refreshing || (activeTab === "blogs" && blogLoading) || (activeTab === "categories" && categoryLoading) || (activeTab === "tags" && tagLoading);

  return (
    <section className="space-y-5 p-2 sm:p-4" onClick={() => setOpenMenuId(null)}>
      <nav className="border-b border-gray-200">
        <div className="flex gap-6 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  switchTab(tab.key);
                }}
                className={`cursor-pointer whitespace-nowrap border-b-2 px-1 py-3 text-sm font-medium transition-all ${
                  active ? tab.activeClass : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Icon />
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((label) => {
          const style = cardStyles[label];
          const Icon = style.icon;
          const active = cardFilter === label;

          return (
            <button
              key={label}
              type="button"
              onClick={() => {
                setCardFilter(label);
                setPillFilter(label === "Total" ? "All" : label);
                setPage(1);
              }}
              className={`min-w-44 cursor-pointer rounded-xl border p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                active ? `${style.border} ${style.soft}` : "border-gray-200 bg-white"
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-600">{label}</span>
                <span className={`grid h-10 w-10 place-items-center rounded-full text-white ${style.color}`}>
                  <Icon />
                </span>
              </div>
              <p className={`flex min-h-9 items-center text-3xl font-bold ${active ? style.text : "text-gray-900"}`}>{activeDataLoading ? <CardValueSkeleton /> : counts[label]}</p>
            </button>
          );
        })}
      </div>

      {(activeTab === "blogs" || activeTab === "categories" || activeTab === "tags") && (
        <div className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">Bulk actions</p>
            <p className="text-xs text-slate-500">
              {selectedIds.size} {activeTab === "blogs" ? "post" : activeTab === "categories" ? "categor" : "tag"}{activeTab === "categories" ? selectedIds.size === 1 ? "y" : "ies" : selectedIds.size === 1 ? "" : "s"} selected.
              {" Choose public/private/draft/trash or delete permanently."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {["public", "private", "draft", "trash", "delete"].map((action) => (
              <button
                key={action}
                type="button"
                disabled={!selectedIds.size || Boolean(processing)}
                onClick={() => openBulkConfirm(action as BulkAction)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold capitalize shadow-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  action === "delete"
                    ? "bg-rose-600 text-white hover:bg-rose-700"
                    : action === "trash"
                      ? "bg-orange-500 text-white hover:bg-orange-600"
                      : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void refresh()}
                disabled={refreshing}
                title="Refresh"
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-gray-300 text-gray-500 transition hover:border-blue-500 hover:text-blue-600 disabled:cursor-wait disabled:opacity-70"
              >
                <FaSync className={refreshing ? "animate-spin" : ""} />
              </button>
              {pills.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => {
                    setPillFilter(pill);
                    setCardFilter(pill === "All" ? "Total" : pill);
                    setPage(1);
                  }}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                    pillFilter === pill ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-600"
                  }`}
                >
                  {pill}
                </button>
              ))}
            </div>
            <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto">
              {activeTab === "blogs" ? (
                <Link
                  href="/dashboard/admin/blogs/create"
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <FaPlus /> Create Blog
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setTaxonomyErrors({});
                    setTaxonomyModal({ tab: activeTab, id: null, name: "", slug: "", status: "Draft" });
                  }}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <FaPlus /> {activeTab === "categories" ? "Create Category" : "Create Tag"}
                </button>
              )}
              <div className="relative w-full sm:w-72">
                <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search..."
                  className="w-full rounded-full border border-gray-300 py-2 pl-9 pr-9 text-sm focus:border-blue-500 focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>
              <label className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-600">
                Rows
                <select
                  value={perPage}
                  onChange={(event) => { setPerPage(Number(event.target.value)); setPage(1); }}
                  className="cursor-pointer bg-transparent text-xs font-semibold text-gray-800 outline-none"
                >
                  {rowPageOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>

        {activeDataLoading ? (
          <LoadingRows />
        ) : (
          <div className="overflow-x-auto">
            {activeTab === "blogs" ? (
              <table className="w-full min-w-[1040px] text-left text-xs">
                <thead>
                  <tr className="border-b bg-gray-50 text-xs uppercase text-gray-500">
                    <th className="px-3 py-3">
                      <input
                        type="checkbox"
                        aria-label="Select all visible blogs"
                        checked={allVisibleSelected}
                        onChange={(event) => {
                          const checked = event.target.checked;
                          setSelectedIds((prev) => {
                            const next = new Set(prev);
                            (paginated as BlogRow[]).forEach((row) => {
                              if (checked) next.add(row.id);
                              else next.delete(row.id);
                            });
                            return next;
                          });
                        }}
                        className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600"
                      />
                    </th>
                    <th className="px-3 py-3">S.No</th>
                    <th className="px-3 py-3">Title</th>
                    <th className="px-3 py-3">Engagement</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Tags</th>
                    <th className="px-3 py-3">Date</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={9}>
                        <EmptyTableState
                          icon={search.trim() ? FaSearch : FaBlog}
                          title={search.trim() ? "No blogs match your filters" : "No blogs yet"}
                          description={search.trim() ? "Try clearing your search or changing the selected status filter to find more blog posts." : "Create your first blog post and it will appear here with category, tag, and engagement details."}
                        />
                      </td>
                    </tr>
                  ) : (paginated as BlogRow[]).map((row, index) => (
                    <tr key={row.id} onClick={() => setSelectedIds((prev) => { const next = new Set(prev); if (next.has(row.id)) next.delete(row.id); else next.add(row.id); return next; })} className={`cursor-pointer border-b last:border-b-0 hover:bg-gray-50 ${selectedIds.has(row.id) ? "bg-blue-50/60" : ""}`}>
                      <td className="px-3 py-3">
                        <input
                          type="checkbox"
                          aria-label={`Select ${row.title}`}
                          checked={selectedIds.has(row.id)}
                          onClick={(event) => event.stopPropagation()}
                          onChange={(event) => {
                            const checked = event.target.checked;
                            setSelectedIds((prev) => {
                              const next = new Set(prev);
                              if (checked) next.add(row.id);
                              else next.delete(row.id);
                              return next;
                            });
                          }}
                          className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600"
                        />
                      </td>
                      <td className="px-3 py-3">{(safePage - 1) * perPage + index + 1}</td>
                      <td className="max-w-sm px-3 py-3">
                        <Link href={`/blog/${row.slug}`} className="font-semibold text-blue-700 hover:underline">
                          {row.title}
                        </Link>
                        <p className="mt-1 line-clamp-1 text-xs text-gray-500">{row.description}</p>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-2 text-xs text-gray-600">
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1">
                            <FaBookmark className="text-slate-500" /> {row.bookmarks}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-1 text-rose-700">
                            <FaHeart /> {row.likes}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-blue-700">
                            <FaCommentDots /> {row.comments}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => applySearchToken(row.category)}
                          className="cursor-pointer rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 hover:border-emerald-400"
                        >
                          {row.category}
                        </button>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {row.tags.length ? (
                            row.tags.map((tag) => (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => applySearchToken(tag)}
                                className="cursor-pointer rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700 hover:border-violet-400"
                              >
                                {tag}
                              </button>
                            ))
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-gray-600">{formatRelativeDate(row.date)}</td>
                      <td className="px-3 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${statusColor[row.status]}`}>{row.status}</span>
                      </td>
                      <td className="relative px-3 py-3 text-right" onClick={(event) => event.stopPropagation()}>
                        <button
                          type="button"
                          className="cursor-pointer rounded-md p-2 text-gray-500 hover:bg-gray-100"
                          onClick={(event) => {
                            event.stopPropagation();
                            setOpenMenuId(openMenuId === row.id ? null : row.id);
                          }}
                        >
                          <FaEllipsisH />
                        </button>
                        {openMenuId === row.id && (
                          <div className="absolute right-3 top-10 z-20 w-40 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                            <button onClick={() => setActiveBlog(row)} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-blue-600 hover:bg-blue-50">
                              <FaEye /> View
                            </button>
                            <Link href={`/dashboard/admin/blogs/edit/${row.id}`} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-emerald-600 hover:bg-emerald-50">
                              <FaRegEdit /> Edit
                            </Link>
                            {row.status === "Trash" ? (
                              <button
                                onClick={() => {
                                  setConfirmAction({
                                    title: "Delete Blog",
                                    message: "This will permanently delete the blog. This action cannot be undone.",
                                    confirmText: "Delete",
                                    tone: "danger",
                                    onConfirm: () => {
                                      void deleteBlog(row.id);
                                    },
                                  });
                                  setOpenMenuId(null);
                                }}
                                className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-rose-600 hover:bg-rose-50"
                              >
                                <FaRegTrashAlt /> Delete
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setConfirmAction({
                                    title: "Move Blog to Trash",
                                    message: "This blog will be moved to trash and can be deleted permanently later.",
                                    confirmText: "Move to Trash",
                                    tone: "warning",
                                    onConfirm: () => {
                                      void updateBlogStatus(row.id, "Trash");
                                    },
                                  });
                                  setOpenMenuId(null);
                                }}
                                className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-orange-600 hover:bg-orange-50"
                              >
                                <FaTrash /> Trash
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full min-w-[820px] text-left text-xs">
                <thead>
                  <tr className="border-b bg-gray-50 text-xs uppercase text-gray-500">
                    <th className="px-3 py-3">
                      <input
                        type="checkbox"
                        aria-label={`Select all visible ${activeTab}`}
                        checked={allVisibleSelected}
                        onChange={(event) => {
                          const checked = event.target.checked;
                          setSelectedIds((prev) => {
                            const next = new Set(prev);
                            (paginated as TaxonomyRow[]).forEach((row) => {
                              if (checked) next.add(row.id);
                              else next.delete(row.id);
                            });
                            return next;
                          });
                        }}
                        className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600"
                      />
                    </th>
                    <th className="px-3 py-3">S.No</th>
                    <th className="px-3 py-3">Name</th>
                    <th className="px-3 py-3">Total Blogs</th>
                    <th className="px-3 py-3">Date</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={7}>
                        <EmptyTableState
                          icon={search.trim() ? FaSearch : activeTab === "categories" ? FaFolder : FaTags}
                          title={search.trim() ? `No ${activeTab} match your filters` : `No ${activeTab} yet`}
                          description={
                            search.trim()
                              ? "Try clearing your search or changing the selected status filter to find more items."
                              : `Create your first blog ${activeTab === "categories" ? "category" : "tag"} and it will appear here with status and usage details.`
                          }
                        />
                      </td>
                    </tr>
                  ) : (paginated as TaxonomyRow[]).map((row, index) => (
                    <tr key={row.id} onClick={() => setSelectedIds((prev) => { const next = new Set(prev); if (next.has(row.id)) next.delete(row.id); else next.add(row.id); return next; })} className={`cursor-pointer border-b last:border-b-0 hover:bg-gray-50 ${selectedIds.has(row.id) ? "bg-blue-50/60" : ""}`}>
                      <td className="px-3 py-3">
                        <input
                          type="checkbox"
                          aria-label={`Select ${row.name}`}
                          checked={selectedIds.has(row.id)}
                          onClick={(event) => event.stopPropagation()}
                          onChange={(event) => {
                            const checked = event.target.checked;
                            setSelectedIds((prev) => {
                              const next = new Set(prev);
                              if (checked) next.add(row.id);
                              else next.delete(row.id);
                              return next;
                            });
                          }}
                          className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600"
                        />
                      </td>
                      <td className="px-3 py-3">{(safePage - 1) * perPage + index + 1}</td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => applySearchToken(row.name)}
                          className="cursor-pointer rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 hover:border-blue-400"
                        >
                          {row.name}
                        </button>
                      </td>
                      <td className="px-3 py-3">{row.totalBlogs}</td>
                      <td className="px-3 py-3 text-gray-600">{formatRelativeDate(row.date)}</td>
                      <td className="px-3 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${statusColor[row.status]}`}>{row.status}</span>
                      </td>
                      <td className="relative px-3 py-3 text-right" onClick={(event) => event.stopPropagation()}>
                        <button
                          type="button"
                          className="cursor-pointer rounded-md p-2 text-gray-500 hover:bg-gray-100"
                          onClick={(event) => {
                            event.stopPropagation();
                            setOpenMenuId(openMenuId === row.id ? null : row.id);
                          }}
                        >
                          <FaEllipsisH />
                        </button>
                        {openMenuId === row.id && (
                          <div className="absolute right-3 top-10 z-20 w-40 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                            <button
                              onClick={() => {
                                setActiveTaxonomy(row);
                                setOpenMenuId(null);
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-blue-600 hover:bg-blue-50"
                            >
                              <FaEye /> View
                            </button>
                            <button
                              onClick={() => {
                                setTaxonomyErrors({});
                                setTaxonomyModal({ tab: activeTab, id: row.id, name: row.name, slug: row.slug, status: row.status });
                                setOpenMenuId(null);
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-emerald-600 hover:bg-emerald-50"
                            >
                              <FaRegEdit /> Edit
                            </button>
                            {row.status === "Trash" ? (
                              <button
                                onClick={() => {
                                  const itemName = activeTab === "categories" ? "Category" : "Tag";
                                  setConfirmAction({
                                    title: `Delete ${itemName}`,
                                    message: "This will permanently remove this item.",
                                    confirmText: "Delete",
                                    tone: "danger",
                                    onConfirm: () => {
                                      void deleteTaxonomy(activeTab, row.id);
                                    },
                                  });
                                  setOpenMenuId(null);
                                }}
                                className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-rose-600 hover:bg-rose-50"
                              >
                                <FaRegTrashAlt /> Delete
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  const itemName = activeTab === "categories" ? "Category" : "Tag";
                                  setConfirmAction({
                                    title: `Move ${itemName} to Trash`,
                                    message: "This item will be moved to trash.",
                                    confirmText: "Move to Trash",
                                    tone: "warning",
                                    onConfirm: () => {
                                      void updateTaxonomyStatus(activeTab, row.id, "Trash");
                                    },
                                  });
                                  setOpenMenuId(null);
                                }}
                                className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-orange-600 hover:bg-orange-50"
                              >
                                <FaTrash /> Trash
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-gray-200 p-4 text-xs text-gray-600 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <p>
              Showing {(safePage - 1) * perPage + (paginated.length ? 1 : 0)} to {(safePage - 1) * perPage + paginated.length} of {filtered.length} entries.
            </p>
          </div>
          {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPage((prev) => Math.max(1, prev - 1))} disabled={safePage === 1} className="cursor-pointer rounded-md border border-gray-300 p-2 disabled:cursor-not-allowed disabled:opacity-40">
              <FaArrowLeft />
            </button>
            {pageButtons.map((num) => (
              <button key={num} type="button" onClick={() => setPage(num)} className={`cursor-pointer rounded-md border px-3 py-1 ${num === safePage ? "border-blue-200 bg-blue-50 text-blue-700" : "border-gray-300 text-gray-700"}`}>
                {num}
              </button>
            ))}
            <button type="button" onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))} disabled={safePage === totalPages} className="cursor-pointer rounded-md border border-gray-300 p-2 disabled:cursor-not-allowed disabled:opacity-40">
              <FaArrowRight />
            </button>
          </div>
          )}
        </div>
      </div>

      {activeBlog && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl rounded-xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Blog Details</h3>
              <button onClick={() => setActiveBlog(null)} className="cursor-pointer rounded-md p-2 hover:bg-gray-100">
                <FaTimes />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <p><span className="font-semibold">Title:</span> {activeBlog.title}</p>
              <p><span className="font-semibold">Slug:</span> {activeBlog.slug}</p>
              <p><span className="font-semibold">Description:</span> {activeBlog.description}</p>
              <p><span className="font-semibold">Meta Description:</span> {activeBlog.metaDescription}</p>
              <p><span className="font-semibold">Category:</span> {activeBlog.category}</p>
              <p><span className="font-semibold">Tags:</span> {activeBlog.tags.join(", ") || "-"}</p>
              <p><span className="font-semibold">Total Bookmarks:</span> {activeBlog.bookmarks}</p>
              <p><span className="font-semibold">Total Likes:</span> {activeBlog.likes}</p>
              <p><span className="font-semibold">Total Comments:</span> {activeBlog.comments}</p>
              <p><span className="font-semibold">Status:</span> {activeBlog.status}</p>
              <p><span className="font-semibold">Allow Comments:</span> {activeBlog.allowComments ? "Yes" : "No"}</p>
              <p><span className="font-semibold">Show Comments:</span> {activeBlog.showComments ? "Yes" : "No"}</p>
            </div>
          </div>
        </div>
      )}

      {activeTaxonomy && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">{activeTab === "categories" ? "Category" : "Tag"} Details</h3>
              <button onClick={() => setActiveTaxonomy(null)} className="cursor-pointer rounded-md p-2 hover:bg-gray-100">
                <FaTimes />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <p><span className="font-semibold">Name:</span> {activeTaxonomy.name}</p>
              <p><span className="font-semibold">Slug:</span> {activeTaxonomy.slug}</p>
              <p><span className="font-semibold">Total Blogs:</span> {activeTaxonomy.totalBlogs}</p>
              <p><span className="font-semibold">Created:</span> {formatRelativeDate(activeTaxonomy.date)}</p>
              <p><span className="font-semibold">Updated:</span> {formatRelativeDate(activeTaxonomy.date)}</p>
              <p><span className="font-semibold">Status:</span> {activeTaxonomy.status}</p>
            </div>
          </div>
        </div>
      )}

      {taxonomyModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                {taxonomyModal.id ? "Edit" : "Create"} {taxonomyModal.tab === "categories" ? "Category" : "Tag"}
              </h3>
              <button
                onClick={() => {
                  setTaxonomyErrors({});
                  setTaxonomyModal(null);
                }}
                className="cursor-pointer rounded-md p-2 hover:bg-gray-100"
              >
                <FaTimes />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <input
                  value={taxonomyModal.name}
                  onChange={(event) => {
                    const nextName = event.target.value;
                    setTaxonomyModal({ ...taxonomyModal, name: nextName, slug: taxonomyModal.id ? taxonomyModal.slug : slugify(nextName) });
                    if (taxonomyErrors.name) setTaxonomyErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Name"
                  className={`w-full rounded-md border p-2 text-sm ${taxonomyErrors.name ? "border-rose-500" : "border-gray-300"}`}
                />
                {taxonomyErrors.name && <p className="mt-1 text-xs text-rose-600">{taxonomyErrors.name}</p>}
              </div>
              <div>
                <input
                  value={taxonomyModal.slug}
                  onChange={(event) => {
                    setTaxonomyModal({ ...taxonomyModal, slug: slugify(event.target.value) });
                    if (taxonomyErrors.slug) setTaxonomyErrors((prev) => ({ ...prev, slug: undefined }));
                  }}
                  placeholder="Slug"
                  className={`w-full rounded-md border p-2 text-sm ${taxonomyErrors.slug ? "border-rose-500" : "border-gray-300"}`}
                />
                {taxonomyErrors.slug && <p className="mt-1 text-xs text-rose-600">{taxonomyErrors.slug}</p>}
              </div>
              <select value={taxonomyModal.status} onChange={(event) => setTaxonomyModal({ ...taxonomyModal, status: event.target.value as Status })} className="w-full rounded-md border border-gray-300 p-2 text-sm">
                {["Public", "Private", "Draft", "Trash"].map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
              <button type="button" onClick={saveTaxonomy} disabled={Boolean(processing)} className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-75">
                {processing ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="admin-confirm-card w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5">
            <div className={`px-6 py-5 text-white ${confirmAction.tone === "danger" ? "bg-gradient-to-r from-rose-600 to-red-700" : confirmAction.tone === "warning" ? "bg-gradient-to-r from-orange-500 to-amber-600" : "bg-gradient-to-r from-emerald-600 to-teal-600"}`}>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/75">Confirmation required</p>
              <h3 className="mt-2 text-xl font-bold">{confirmAction.title}</h3>
            </div>
            <div className="p-6">
              <p className="text-sm leading-6 text-gray-600">{confirmAction.message}</p>
              {confirmAction.requiredValue && (
                <div className="mt-5">
                  <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">{confirmAction.helperText}</label>
                  <input
                    value={confirmInput}
                    onChange={(event) => setConfirmInput(event.target.value)}
                    autoFocus
                    placeholder={confirmAction.requiredValue}
                    className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm font-semibold outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              )}
              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => { setConfirmAction(null); setConfirmInput(""); }} className="cursor-pointer rounded-full border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={Boolean(confirmAction.requiredValue) && confirmInput.trim() !== confirmAction.requiredValue}
                  onClick={() => {
                    confirmAction.onConfirm();
                    setConfirmAction(null);
                    setConfirmInput("");
                  }}
                  className={`cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-40 ${confirmAction.tone === "danger" ? "bg-rose-600 hover:bg-rose-700" : confirmAction.tone === "warning" ? "bg-orange-500 hover:bg-orange-600" : "bg-emerald-600 hover:bg-emerald-700"}`}
                >
                  {confirmAction.confirmText}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {processing && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-white/70 p-4 backdrop-blur-sm">
          <div className="admin-processing-card flex min-w-64 flex-col items-center gap-3 rounded-3xl border border-gray-200 bg-white px-8 py-7 text-center text-sm font-semibold text-gray-800 shadow-2xl">
            {processing.done ? (
              <span className={`admin-success-check grid h-16 w-16 place-items-center rounded-full text-2xl text-white ${processing.tone === "danger" ? "bg-rose-600" : processing.tone === "warning" ? "bg-orange-500" : "bg-emerald-600"}`}>
                <FaCheck />
              </span>
            ) : (
              <span className="grid h-16 w-16 place-items-center rounded-full bg-slate-50 ring-1 ring-slate-100">
                <FaSpinner className={`animate-spin text-3xl ${processing.tone === "danger" ? "text-rose-600" : processing.tone === "warning" ? "text-orange-500" : "text-emerald-600"}`} />
              </span>
            )}
            <span>{processing.label}</span>
          </div>
        </div>
      )}

      <div className="pointer-events-none fixed right-4 top-4 z-[80] flex w-full max-w-sm flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`admin-toast relative flex items-start gap-3 rounded-2xl border bg-white px-4 py-3 text-sm font-semibold shadow-2xl transition-all duration-300 ${
              toast.tone === "danger"
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : toast.tone === "warning"
                  ? "border-orange-200 bg-orange-50 text-orange-800"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            <span className={`mt-0.5 grid h-5 w-5 place-items-center rounded-full text-white ${toast.tone === "danger" ? "bg-rose-600" : toast.tone === "warning" ? "bg-orange-500" : "bg-emerald-600"}`}>
              {toast.tone === "danger" || toast.tone === "warning" ? <FaExclamationTriangle className="text-[10px]" /> : <FaCheckCircle className="text-xs" />}
            </span>
            {toast.message}
          </div>
        ))}
      </div>
    </section>
  );
}
