"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { extractApiError } from "@/lib/api-client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FaArrowLeft,
  FaArrowRight,
  FaBookOpen,
  FaCheck,
  FaCheckCircle,
  FaEllipsisH,
  FaExclamationTriangle,
  FaEye,
  FaFileAlt,
  FaFolder,
  FaGlobeAsia,
  FaGraduationCap,
  FaImage,
  FaLayerGroup,
  FaLock,
  FaPlus,
  FaRegEdit,
  FaRegTrashAlt,
  FaSearch,
  FaSpinner,
  FaSync,
  FaTimes,
  FaTrash,
} from "react-icons/fa";

export type CourseAdminTab = "courses" | "classes" | "categories";

type Status = "public" | "private" | "draft" | "trash";
type CardFilter = "total" | Status;
type PillFilter = "all" | Status;
type OperationTone = "success" | "danger" | "warning";
type BulkAction = "public" | "private" | "draft" | "trash" | "delete";

type CourseRow = {
  id: string;
  name: string;
  slug: string;
  totalClasses: number;
  category: string;
  status: Status;
};

type ClassRow = {
  id: string;
  name: string;
  slug: string;
  totalBookmarks: number;
  totalComments: number;
  courseName: string;
  status: Status;
};

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  createdAt: string;
  totalCourses: number;
  totalClasses: number;
  status: Status;
};

type Row = CourseRow | ClassRow | CategoryRow;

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

type CoursesAdminClientProps = {
  initialTab: CourseAdminTab;
};

const tabItems = [
  { key: "courses" as const, label: "Courses", icon: FaGraduationCap, accent: "border-blue-600 text-blue-600" },
  { key: "classes" as const, label: "Classes", icon: FaBookOpen, accent: "border-emerald-600 text-emerald-600" },
  { key: "categories" as const, label: "Categories", icon: FaFolder, accent: "border-violet-600 text-violet-600" },
];

const cardFilters: CardFilter[] = ["total", "public", "private", "draft", "trash"];
const pillFilters: PillFilter[] = ["all", "public", "private", "draft", "trash"];

const filterLabel: Record<CardFilter | PillFilter, string> = {
  all: "All",
  total: "Total",
  public: "Public",
  private: "Private",
  draft: "Draft",
  trash: "Trash",
};

const tabSingular: Record<CourseAdminTab, string> = {
  courses: "Course",
  classes: "Class",
  categories: "Category",
};

const cardStyles: Record<CardFilter, { icon: typeof FaLayerGroup; color: string; soft: string; border: string; text: string }> = {
  total: { icon: FaLayerGroup, color: "bg-slate-900", soft: "bg-slate-50", border: "border-slate-200", text: "text-slate-900" },
  public: { icon: FaGlobeAsia, color: "bg-emerald-600", soft: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700" },
  private: { icon: FaLock, color: "bg-indigo-600", soft: "bg-indigo-50", border: "border-indigo-200", text: "text-indigo-700" },
  draft: { icon: FaFileAlt, color: "bg-amber-500", soft: "bg-amber-50", border: "border-amber-200", text: "text-amber-700" },
  trash: { icon: FaTrash, color: "bg-rose-600", soft: "bg-rose-50", border: "border-rose-200", text: "text-rose-700" },
};

const statusColor: Record<Status, string> = {
  public: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  private: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  draft: "bg-amber-50 text-amber-700 ring-amber-200",
  trash: "bg-rose-50 text-rose-700 ring-rose-200",
};

const validTabs = new Set<CourseAdminTab>(["courses", "classes", "categories"]);

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function CardValueSkeleton() {
  return <span className="h-8 w-14 animate-pulse rounded-md bg-slate-200" />;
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

function kindFromTab(tab: CourseAdminTab) {
  return tab === "courses" ? "course" : tab === "classes" ? "class" : "category";
}

function rowSearchBlob(tab: CourseAdminTab, row: Row) {
  if (tab === "courses") {
    const course = row as CourseRow;
    return [course.name, course.slug, course.category, course.status].join(" ").toLowerCase();
  }

  if (tab === "classes") {
    const classItem = row as ClassRow;
    return [classItem.name, classItem.slug, classItem.courseName, classItem.status].join(" ").toLowerCase();
  }

  const category = row as CategoryRow;
  return [category.name, category.slug, category.icon, category.status].join(" ").toLowerCase();
}


type ApiItem = Record<string, unknown> & { id?: string; _id?: string; status?: Status };
type ApiListResponse = { success: boolean; message?: string; data?: ApiItem[]; pagination?: { page: number; limit: number; total: number; pages: number } };
type ApiMutationResponse = { success: boolean; message?: string; data?: ApiItem; modifiedCount?: number };

const endpoints: Record<CourseAdminTab, string> = {
  courses: "/api/v1/admin/courses",
  classes: "/api/v1/admin/classes",
  categories: "/api/v1/admin/course-categories",
};



function asString(value: unknown, fallback = "") {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return fallback;
}

function asNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function relationName(value: unknown, fallback = "Unassigned") {
  if (value && typeof value === "object" && "name" in value) return asString((value as { name?: unknown }).name, fallback);
  if (value && typeof value === "object" && "title" in value) return asString((value as { title?: unknown }).title, fallback);
  return asString(value, fallback);
}

function mapApiRow(tab: CourseAdminTab, item: ApiItem): Row {
  const id = asString(item.id ?? item._id);
  const status = (item.status ?? "draft") as Status;
  if (tab === "courses") return { id, name: asString(item.name), slug: asString(item.slug), totalClasses: asNumber(item.total_classes), category: relationName(item.category), status };
  if (tab === "classes") return { id, name: asString(item.title ?? item.name), slug: asString(item.slug), totalBookmarks: asNumber(item.total_bookmarks), totalComments: asNumber(item.total_comments), courseName: relationName(item.course_id, "No course"), status };
  return { id, name: asString(item.name), slug: asString(item.slug), icon: asString(item.icon), createdAt: asString(item.createdAt ?? item.created_at), totalCourses: asNumber(item.total_courses), totalClasses: asNumber(item.total_classes), status };
}


export default function CoursesAdminClient({ initialTab }: CoursesAdminClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loadedTabs, setLoadedTabs] = useState<Set<CourseAdminTab>>(new Set());
  const [tabLoading, setTabLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cardFilter, setCardFilter] = useState<CardFilter>("total");
  const [pillFilter, setPillFilter] = useState<PillFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeCategory, setActiveCategory] = useState<CategoryRow | null>(null);
  const [categoryModal, setCategoryModal] = useState<{ id: string | null; name: string; slug: string; icon: string; status: Status; totalCourses: number; totalClasses: number } | null>(null);
  const [categoryErrors, setCategoryErrors] = useState<{ name?: string; icon?: string; slug?: string }>({});
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [confirmInput, setConfirmInput] = useState("");
  const [processing, setProcessing] = useState<{ label: string; tone: OperationTone; done?: boolean } | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const tabParam = searchParams.get("tab") as CourseAdminTab | null;
  const activeTab = tabParam && validTabs.has(tabParam) ? tabParam : "courses";

  const setRowsForTab = useCallback((tab: CourseAdminTab, nextRows: Row[]) => {
    if (tab === "courses") setCourses(nextRows as CourseRow[]);
    if (tab === "classes") setClasses(nextRows as ClassRow[]);
    if (tab === "categories") setCategories(nextRows as CategoryRow[]);
  }, []);

  const pushToast = useCallback((message: string, tone: OperationTone = "success") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), 2800);
  }, []);

  const loadTab = useCallback(async (tab: CourseAdminTab, showLoader = true) => {
    if (showLoader) setTabLoading(true);
    try {
      const response = await fetch(`${endpoints[tab]}?limit=100`, { cache: "no-store" });
      const payload = (await response.json().catch(() => ({}))) as ApiListResponse;
      if (!response.ok || !payload.success) throw new Error(payload.message ?? "Unable to load data");
      setRowsForTab(tab, (payload.data ?? []).map((item) => mapApiRow(tab, item)));
      setLoadedTabs((prev) => new Set(prev).add(tab));
    } catch (error) {
      setRowsForTab(tab, []);
      pushToast(error instanceof Error ? error.message : "Unable to load data.", "warning");
    } finally {
      if (showLoader) setTabLoading(false);
    }
  }, [pushToast, setRowsForTab]);

  useEffect(() => {
    void loadTab(initialTab, true);
  }, [initialTab, loadTab]);

  useEffect(() => {
    setSelectedIds(new Set());
    if (!loadedTabs.has(activeTab)) void loadTab(activeTab, true);
  }, [activeTab, loadTab, loadedTabs]);

  useEffect(() => {
    const message = window.sessionStorage.getItem("courses:toast");
    if (!message) return;
    window.sessionStorage.removeItem("courses:toast");
    pushToast(message, "success");
  }, [pushToast]);

  const resetFilters = () => {
    setSearch("");
    setCardFilter("total");
    setPillFilter("all");
    setPage(1);
    setOpenMenuId(null);
    setSelectedIds(new Set());
  };

  const rows = activeTab === "courses" ? courses : activeTab === "classes" ? classes : categories;

  const playDoneSound = useCallback(() => {
    void (async () => {
      try {
        const audio = new Audio("https://solvedpyqs.s3.ap-south-1.amazonaws.com/public/development/done.mp3");
        audio.volume = 0.45;
        await audio.play();
      } catch {
        // Browsers can block audio; the success UI should still complete.
      }
    })();
  }, []);

  const finishProcessing = useCallback((label: string, tone: OperationTone = "success") => {
    playDoneSound();
    setProcessing({ label, tone, done: true });
    window.setTimeout(() => setProcessing(null), 1100);
  }, [playDoneSound]);

  const validateCategoryForm = () => {
    if (!categoryModal) return false;
    const nextErrors: { name?: string; icon?: string; slug?: string } = {};
    const trimmedName = categoryModal.name.trim();
    const trimmedIcon = categoryModal.icon.trim();
    const trimmedSlug = categoryModal.slug.trim();

    if (!trimmedName) nextErrors.name = "Name is required.";
    if (trimmedName.length > 100) nextErrors.name = "Name must be 100 characters or less.";
    if (!trimmedIcon) nextErrors.icon = "Icon is required.";
    if (trimmedIcon.length > 300) nextErrors.icon = "Icon must be 300 characters or less.";
    if (!trimmedSlug) nextErrors.slug = "Slug is required.";
    if (trimmedSlug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trimmedSlug)) nextErrors.slug = "Slug must be lowercase with hyphens only.";
    if (categories.some((item) => item.slug.toLowerCase() === trimmedSlug.toLowerCase() && item.id !== categoryModal.id)) nextErrors.slug = "Slug already exists.";

    setCategoryErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const saveCategory = async () => {
    if (!categoryModal || !validateCategoryForm()) return;
    const isEdit = Boolean(categoryModal.id);
    setProcessing({ label: `${isEdit ? "Updating" : "Creating"} category...`, tone: "success" });

    try {
      const payload = {
        name: categoryModal.name.trim(),
        slug: categoryModal.slug.trim(),
        icon: categoryModal.icon.trim(),
        total_courses: categoryModal.totalCourses,
        total_classes: categoryModal.totalClasses,
        status: categoryModal.status,
      };
      const response = categoryModal.id
        ? await axios.patch<ApiMutationResponse>(`${endpoints.categories}/${categoryModal.id}`, payload)
        : await axios.post<ApiMutationResponse>(endpoints.categories, payload);
      const saved = response.data.data ? mapApiRow("categories", response.data.data) as CategoryRow : null;

      if (saved) {
        setCategories((prev) => (isEdit ? prev.map((item) => (item.id === saved.id ? saved : item)) : [saved, ...prev]));
        setActiveCategory((prev) => (prev?.id === saved.id ? saved : prev));
      }

      setCategoryModal(null);
      setCategoryErrors({});
      pushToast(response.data.message || `Category ${isEdit ? "updated" : "created"} successfully.`);
      finishProcessing(`Category ${isEdit ? "updated" : "created"}`, "success");
    } catch (error) {
      const apiError = extractApiError(error);
      const nextErrors: { name?: string; icon?: string; slug?: string } = {};
      apiError.errors.forEach((item) => {
        if (item.field === "name" || item.field === "icon" || item.field === "slug") nextErrors[item.field] = item.message;
      });
      setCategoryErrors(nextErrors);
      pushToast(apiError.message, "danger");
      setProcessing(null);
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const runWithProcessing = async (label: string, tone: OperationTone, action: () => Promise<string | void> | string | void, fallbackMessage: string) => {
    setProcessing({ label, tone });
    try {
      const message = (await action()) || fallbackMessage;
      pushToast(message, tone);
      finishProcessing("Done", tone);
    } catch (error) {
      setProcessing(null);
      pushToast(error instanceof Error ? error.message : "Action failed. Please try again.", "danger");
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    resetFilters();
    await loadTab(activeTab, false);
    setRefreshing(false);
    pushToast(`${tabSingular[activeTab]} list refreshed successfully.`);
  };

  const switchTab = (tab: CourseAdminTab) => {
    resetFilters();
    const params = new URLSearchParams(searchParams.toString());

    if (tab === "courses") params.delete("tab");
    else params.set("tab", tab);

    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const updateRowStatus = async (rowId: string, status: Status) => {
    const response = await fetch(`${endpoints[activeTab]}/${rowId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const payload = (await response.json().catch(() => ({}))) as ApiMutationResponse;
    if (!response.ok || !payload.success) throw new Error(payload.message ?? "Unable to update status");
    setRowsForTab(activeTab, rows.map((item) => (item.id === rowId ? { ...item, status } : item)));
    return payload.message;
  };

  const deleteRow = async (rowId: string) => {
    const response = await fetch(`${endpoints[activeTab]}/${rowId}`, { method: "DELETE" });
    const payload = (await response.json().catch(() => ({}))) as ApiMutationResponse;
    if (!response.ok || !payload.success) throw new Error(payload.message ?? "Unable to delete item");
    setRowsForTab(activeTab, rows.filter((item) => item.id !== rowId));
    setSelectedIds((prev) => new Set([...prev].filter((id) => id !== rowId)));
    return payload.message;
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesCard = cardFilter === "total" || row.status === cardFilter;
      const matchesPill = pillFilter === "all" || row.status === pillFilter;
      const matchesSearch = q === "" || rowSearchBlob(activeTab, row).includes(q);

      return matchesCard && matchesPill && matchesSearch;
    });
  }, [activeTab, cardFilter, pillFilter, rows, search]);

  const counts = useMemo(
    () => ({
      total: rows.length,
      public: rows.filter((row) => row.status === "public").length,
      private: rows.filter((row) => row.status === "private").length,
      draft: rows.filter((row) => row.status === "draft").length,
      trash: rows.filter((row) => row.status === "trash").length,
    }),
    [rows],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * perPage, safePage * perPage);
  const pageButtons = Array.from({ length: totalPages }, (_, index) => index + 1);
  const rowPageOptions = [20, 40, 60, 80, 100].filter((option) => option === 20 || filtered.length > option - 20);
  const activeDataLoading = tabLoading || refreshing;
  const createHref = `/dashboard/admin/courses/create/${kindFromTab(activeTab)}`;
  const visibleIds = paginated.map((row) => row.id);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
  const toggleRow = (rowId: string) => setSelectedIds((prev) => { const next = new Set(prev); if (next.has(rowId)) next.delete(rowId); else next.add(rowId); return next; });
  const toggleVisible = () => setSelectedIds((prev) => { const next = new Set(prev); visibleIds.forEach((id) => { if (allVisibleSelected) next.delete(id); else next.add(id); }); return next; });
  const bulkAction = (action: "delete" | "status", status?: Status) => runWithProcessing(`${action === "delete" ? "Deleting" : "Updating"} selected ${tabSingular[activeTab].toLowerCase()}s...`, action === "delete" ? "danger" : status === "trash" ? "warning" : "success", async () => {
    const ids = [...selectedIds];
    const response = await fetch(`${endpoints[activeTab]}/bulk`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids, action, status }) });
    const payload = (await response.json().catch(() => ({}))) as ApiMutationResponse;
    if (!response.ok || !payload.success) throw new Error(payload.message ?? "Bulk action failed");
    if (action === "delete") setRowsForTab(activeTab, rows.filter((row) => !selectedIds.has(row.id)));
    else if (status) setRowsForTab(activeTab, rows.map((row) => selectedIds.has(row.id) ? { ...row, status } : row));
    setSelectedIds(new Set());
    return payload.message;
  }, "Bulk action completed.");


  const openBulkConfirm = (action: BulkAction) => {
    const count = selectedIds.size;
    if (!count) return;
    const label = action[0].toUpperCase() + action.slice(1);
    const requiredValue = action === "delete" ? "delete" : action === "trash" ? "trash" : "confirm";
    const singular = tabSingular[activeTab].toLowerCase();
    const plural = count === 1 ? singular : `${singular}s`;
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
      onConfirm: () => { void (action === "delete" ? bulkAction("delete") : bulkAction("status", action)); },
    });
  };

  return (
    <section className="space-y-5 p-2 sm:p-4" onClick={() => setOpenMenuId(null)}>
      <nav className="border-b border-gray-200">
        <div className="flex gap-6 overflow-x-auto">
          {tabItems.map((tab) => {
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
                className={`cursor-pointer whitespace-nowrap border-b-2 px-1 py-3 text-sm font-medium transition-all ${active ? tab.accent : "border-transparent text-gray-500 hover:text-gray-800"}`}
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
        {cardFilters.map((label) => {
          const style = cardStyles[label];
          const Icon = style.icon;
          const active = cardFilter === label;

          return (
            <button
              key={label}
              type="button"
              onClick={() => {
                setCardFilter(label);
                setPillFilter(label === "total" ? "all" : label);
                setPage(1);
              }}
              className={`min-w-44 cursor-pointer rounded-xl border p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${active ? `${style.border} ${style.soft}` : "border-gray-200 bg-white"}`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-600">{filterLabel[label]}</span>
                <span className={`grid h-10 w-10 place-items-center rounded-full text-white ${style.color}`}>
                  <Icon />
                </span>
              </div>
              <p className={`flex min-h-9 items-center text-3xl font-bold ${active ? style.text : "text-gray-900"}`}>{activeDataLoading ? <CardValueSkeleton /> : counts[label]}</p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-4 text-sm text-blue-900 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">Bulk actions</p>
          <p className="text-xs text-slate-500">{selectedIds.size} {tabSingular[activeTab].toLowerCase()}{selectedIds.size === 1 ? "" : "s"} selected. Choose public/private/draft/trash or delete permanently.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["public", "private", "draft", "trash"] as Status[]).map((status) => (
            <button key={status} type="button" disabled={!selectedIds.size || Boolean(processing)} onClick={() => openBulkConfirm(status)} className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold capitalize shadow-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${status === "trash" ? "bg-orange-500 text-white hover:bg-orange-600" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"}`}>{filterLabel[status]}</button>
          ))}
          <button type="button" disabled={!selectedIds.size || Boolean(processing)} onClick={() => openBulkConfirm("delete")} className="cursor-pointer rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40">Delete</button>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={refresh}
                disabled={refreshing}
                title="Refresh"
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-gray-300 text-gray-500 transition hover:border-blue-500 hover:text-blue-600 disabled:cursor-wait disabled:opacity-70"
              >
                <FaSync className={refreshing ? "animate-spin" : ""} />
              </button>
              {pillFilters.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => {
                    setPillFilter(pill);
                    setCardFilter(pill === "all" ? "total" : pill);
                    setPage(1);
                  }}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium transition ${pillFilter === pill ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-600"}`}
                >
                  {filterLabel[pill]}
                </button>
              ))}
            </div>

            <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto">
              {activeTab === "categories" ? (
                <button type="button" onClick={() => { setCategoryErrors({}); setCategoryModal({ id: null, name: "", slug: "", icon: "", status: "draft", totalCourses: 0, totalClasses: 0 }); }} className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 sm:w-auto">
                  <FaPlus /> Create Category
                </button>
              ) : (
                <Link href={createHref} className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 sm:w-auto">
                  <FaPlus /> Create {tabSingular[activeTab]}
                </Link>
              )}
              <label className="relative min-w-0 sm:w-72">
                <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search..."
                  className="w-full rounded-full border border-gray-300 py-2 pl-9 pr-9 text-sm outline-none transition focus:border-blue-500"
                />
                {search && (
                  <button type="button" onClick={() => setSearch("")} className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700">
                    <FaTimes />
                  </button>
                )}
              </label>
              <label className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-600">Rows <select value={perPage} onChange={(event) => { setPerPage(Number(event.target.value)); setPage(1); }} className="cursor-pointer bg-transparent text-xs font-semibold text-gray-800 outline-none">{rowPageOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
            </div>
          </div>
        </div>

        {activeDataLoading ? (
          <LoadingRows />
        ) : (
          <div className="overflow-x-auto">
            {activeTab === "courses" && <CoursesTable rows={paginated as CourseRow[]} safePage={safePage} perPage={perPage} openMenuId={openMenuId} setOpenMenuId={setOpenMenuId} setConfirmAction={setConfirmAction} runWithProcessing={runWithProcessing} updateRowStatus={updateRowStatus} deleteRow={deleteRow} selectedIds={selectedIds} toggleRow={toggleRow} toggleVisible={toggleVisible} allVisibleSelected={allVisibleSelected} setActiveCategory={setActiveCategory} setCategoryModal={setCategoryModal} setCategoryErrors={setCategoryErrors} />}
            {activeTab === "classes" && <ClassesTable rows={paginated as ClassRow[]} safePage={safePage} perPage={perPage} openMenuId={openMenuId} setOpenMenuId={setOpenMenuId} setConfirmAction={setConfirmAction} runWithProcessing={runWithProcessing} updateRowStatus={updateRowStatus} deleteRow={deleteRow} selectedIds={selectedIds} toggleRow={toggleRow} toggleVisible={toggleVisible} allVisibleSelected={allVisibleSelected} setActiveCategory={setActiveCategory} setCategoryModal={setCategoryModal} setCategoryErrors={setCategoryErrors} />}
            {activeTab === "categories" && <CategoriesTable rows={paginated as CategoryRow[]} safePage={safePage} perPage={perPage} openMenuId={openMenuId} setOpenMenuId={setOpenMenuId} setConfirmAction={setConfirmAction} runWithProcessing={runWithProcessing} updateRowStatus={updateRowStatus} deleteRow={deleteRow} selectedIds={selectedIds} toggleRow={toggleRow} toggleVisible={toggleVisible} allVisibleSelected={allVisibleSelected} setActiveCategory={setActiveCategory} setCategoryModal={setCategoryModal} setCategoryErrors={setCategoryErrors} />}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-gray-200 p-4 text-xs text-gray-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Showing {(safePage - 1) * perPage + (paginated.length ? 1 : 0)} to {(safePage - 1) * perPage + paginated.length} of {filtered.length} entries.
          </p>
          {totalPages > 1 && (
          <div className="flex flex-wrap items-center gap-2">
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

      {activeCategory && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Category Details</h3>
              <button onClick={() => setActiveCategory(null)} className="cursor-pointer rounded-md p-2 hover:bg-gray-100">
                <FaTimes />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <p><span className="font-semibold">Name:</span> {activeCategory.name}</p>
              <p><span className="font-semibold">Icon:</span> <CategoryIcon value={activeCategory.icon} /></p>
              <p><span className="font-semibold">Slug:</span> {activeCategory.slug}</p>
              <p><span className="font-semibold">Date:</span> {formatRelativeDate(activeCategory.createdAt)}</p>
              <p><span className="font-semibold">Total Courses:</span> {activeCategory.totalCourses}</p>
              <p><span className="font-semibold">Total Classes:</span> {activeCategory.totalClasses}</p>
              <p><span className="font-semibold">Status:</span> {filterLabel[activeCategory.status]}</p>
            </div>
          </div>
        </div>
      )}

      {categoryModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">{categoryModal.id ? "Edit" : "Create"} Category</h3>
              <button onClick={() => { setCategoryErrors({}); setCategoryModal(null); }} className="cursor-pointer rounded-md p-2 hover:bg-gray-100">
                <FaTimes />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <input
                  value={categoryModal.name}
                  onChange={(event) => {
                    const nextName = event.target.value;
                    setCategoryModal({ ...categoryModal, name: nextName, slug: categoryModal.id ? categoryModal.slug : slugify(nextName) });
                    if (categoryErrors.name) setCategoryErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Name"
                  className={`w-full rounded-md border p-2 text-sm ${categoryErrors.name ? "border-rose-500" : "border-gray-300"}`}
                />
                {categoryErrors.name && <p className="mt-1 text-xs text-rose-600">{categoryErrors.name}</p>}
              </div>
              <div>
                <input
                  value={categoryModal.icon}
                  onChange={(event) => {
                    setCategoryModal({ ...categoryModal, icon: event.target.value });
                    if (categoryErrors.icon) setCategoryErrors((prev) => ({ ...prev, icon: undefined }));
                  }}
                  placeholder="Icon (emoji, class, or URL)"
                  className={`w-full rounded-md border p-2 text-sm ${categoryErrors.icon ? "border-rose-500" : "border-gray-300"}`}
                />
                {categoryErrors.icon && <p className="mt-1 text-xs text-rose-600">{categoryErrors.icon}</p>}
              </div>
              <div>
                <input
                  value={categoryModal.slug}
                  onChange={(event) => {
                    setCategoryModal({ ...categoryModal, slug: slugify(event.target.value) });
                    if (categoryErrors.slug) setCategoryErrors((prev) => ({ ...prev, slug: undefined }));
                  }}
                  placeholder="Slug"
                  className={`w-full rounded-md border p-2 text-sm ${categoryErrors.slug ? "border-rose-500" : "border-gray-300"}`}
                />
                {categoryErrors.slug && <p className="mt-1 text-xs text-rose-600">{categoryErrors.slug}</p>}
              </div>
              <select value={categoryModal.status} onChange={(event) => setCategoryModal({ ...categoryModal, status: event.target.value as Status })} className="w-full rounded-md border border-gray-300 p-2 text-sm">
                {(["public", "private", "draft", "trash"] as Status[]).map((status) => (
                  <option key={status} value={status}>{filterLabel[status]}</option>
                ))}
              </select>
              <button type="button" onClick={saveCategory} disabled={Boolean(processing)} className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-75">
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

type TableCommonProps = {
  safePage: number;
  perPage: number;
  openMenuId: string | null;
  setOpenMenuId: (id: string | null) => void;
  setConfirmAction: (action: ConfirmAction | null) => void;
  runWithProcessing: (label: string, tone: OperationTone, action: () => Promise<string | void> | string | void, message: string) => void;
  updateRowStatus: (rowId: string, status: Status) => Promise<string | void>;
  deleteRow: (rowId: string) => Promise<string | void>;
  selectedIds: Set<string>;
  toggleRow: (rowId: string) => void;
  toggleVisible: () => void;
  allVisibleSelected: boolean;
  setActiveCategory?: (row: CategoryRow | null) => void;
  setCategoryModal?: (modal: { id: string | null; name: string; slug: string; icon: string; status: Status; totalCourses: number; totalClasses: number } | null) => void;
  setCategoryErrors?: (errors: { name?: string; icon?: string; slug?: string }) => void;
};

function CoursesTable({ rows, ...props }: TableCommonProps & { rows: CourseRow[] }) {
  return (
    <table className="w-full min-w-[860px] text-left text-xs">
      <thead>
        <tr className="border-b bg-gray-50 text-xs uppercase text-gray-500">
          <th className="px-3 py-3"><input type="checkbox" aria-label="Select all visible rows" checked={props.allVisibleSelected} onChange={props.toggleVisible} className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600" /></th><th className="px-3 py-3">S.No</th>
          <th className="px-3 py-3">Name</th>
          <th className="px-3 py-3">Total Classes</th>
          <th className="px-3 py-3">Category</th>
          <th className="px-3 py-3">Status</th>
          <th className="px-3 py-3 text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr><td colSpan={7}><EmptyTableState icon={FaSearch} title="No courses match your filters" description="Try clearing your search or changing the selected status filter to find more courses." /></td></tr>
        ) : rows.map((row, index) => (
          <tr key={row.id} onClick={() => props.toggleRow(row.id)} className={`cursor-pointer border-b last:border-b-0 hover:bg-gray-50 ${props.selectedIds.has(row.id) ? "bg-blue-50/60" : ""}`}>
            <td className="px-3 py-3"><input type="checkbox" aria-label={`Select ${row.name}`} checked={props.selectedIds.has(row.id)} onChange={(event) => { event.stopPropagation(); props.toggleRow(row.id); }} onClick={(event) => event.stopPropagation()} className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600" /></td>
            <td className="px-3 py-3">{(props.safePage - 1) * props.perPage + index + 1}</td>
            <td className="px-3 py-3">
              <div className="font-semibold text-gray-900">{row.name}</div>
              <div className="text-xs text-gray-500">{row.slug}</div>
            </td>
            <td className="px-3 py-3">{row.totalClasses}</td>
            <td className="px-3 py-3">
              <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{row.category}</span>
            </td>
            <td className="px-3 py-3">
              <StatusPill status={row.status} />
            </td>
            <td className="relative px-3 py-3 text-right" onClick={(event) => event.stopPropagation()}>
              <ActionMenu tab="courses" row={row} {...props} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ClassesTable({ rows, ...props }: TableCommonProps & { rows: ClassRow[] }) {
  return (
    <table className="w-full min-w-[940px] text-left text-xs">
      <thead>
        <tr className="border-b bg-gray-50 text-xs uppercase text-gray-500">
          <th className="px-3 py-3"><input type="checkbox" aria-label="Select all visible rows" checked={props.allVisibleSelected} onChange={props.toggleVisible} className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600" /></th><th className="px-3 py-3">S.No</th>
          <th className="px-3 py-3">Name</th>
          <th className="px-3 py-3">Bookmarks</th>
          <th className="px-3 py-3">Comments</th>
          <th className="px-3 py-3">Course Name</th>
          <th className="px-3 py-3">Status</th>
          <th className="px-3 py-3 text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr><td colSpan={8}><EmptyTableState icon={FaSearch} title="No classes match your filters" description="Try clearing your search or changing the selected status filter to find more classes." /></td></tr>
        ) : rows.map((row, index) => (
          <tr key={row.id} onClick={() => props.toggleRow(row.id)} className={`cursor-pointer border-b last:border-b-0 hover:bg-gray-50 ${props.selectedIds.has(row.id) ? "bg-blue-50/60" : ""}`}>
            <td className="px-3 py-3"><input type="checkbox" aria-label={`Select ${row.name}`} checked={props.selectedIds.has(row.id)} onChange={(event) => { event.stopPropagation(); props.toggleRow(row.id); }} onClick={(event) => event.stopPropagation()} className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600" /></td>
            <td className="px-3 py-3">{(props.safePage - 1) * props.perPage + index + 1}</td>
            <td className="px-3 py-3">
              <div className="font-semibold text-gray-900">{row.name}</div>
              <div className="text-xs text-gray-500">{row.slug}</div>
            </td>
            <td className="px-3 py-3">{row.totalBookmarks}</td>
            <td className="px-3 py-3">{row.totalComments}</td>
            <td className="px-3 py-3">{row.courseName}</td>
            <td className="px-3 py-3">
              <StatusPill status={row.status} />
            </td>
            <td className="relative px-3 py-3 text-right" onClick={(event) => event.stopPropagation()}>
              <ActionMenu tab="classes" row={row} {...props} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function CategoriesTable({ rows, ...props }: TableCommonProps & { rows: CategoryRow[] }) {
  return (
    <table className="w-full min-w-[820px] text-left text-xs">
      <thead>
        <tr className="border-b bg-gray-50 text-xs uppercase text-gray-500">
          <th className="px-3 py-3"><input type="checkbox" aria-label="Select all visible rows" checked={props.allVisibleSelected} onChange={props.toggleVisible} className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600" /></th><th className="px-3 py-3">S.No</th>
          <th className="px-3 py-3">Icon</th>
          <th className="px-3 py-3">Name</th>
          <th className="px-3 py-3">Total Courses</th>
          <th className="px-3 py-3">Total Classes</th>
          <th className="px-3 py-3">Status</th>
          <th className="px-3 py-3">Date</th>
          <th className="px-3 py-3 text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr><td colSpan={9}><EmptyTableState icon={FaFolder} title="No category available" description="Create your first course category and it will appear here with status and usage details." /></td></tr>
        ) : rows.map((row, index) => (
          <tr key={row.id} onClick={() => props.toggleRow(row.id)} className={`cursor-pointer border-b last:border-b-0 hover:bg-gray-50 ${props.selectedIds.has(row.id) ? "bg-blue-50/60" : ""}`}>
            <td className="px-3 py-3"><input type="checkbox" aria-label={`Select ${row.name}`} checked={props.selectedIds.has(row.id)} onChange={(event) => { event.stopPropagation(); props.toggleRow(row.id); }} onClick={(event) => event.stopPropagation()} className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600" /></td>
            <td className="px-3 py-3">{(props.safePage - 1) * props.perPage + index + 1}</td>
            <td className="px-3 py-3"><CategoryIcon value={row.icon} /></td>
            <td className="px-3 py-3">
              <div className="font-semibold text-gray-900">{row.name}</div>
              <div className="text-xs text-gray-500">{row.slug}</div>
            </td>
            <td className="px-3 py-3">{row.totalCourses}</td>
            <td className="px-3 py-3">{row.totalClasses}</td>
            <td className="px-3 py-3">
              <StatusPill status={row.status} />
            </td>
            <td className="px-3 py-3 text-gray-600">{formatRelativeDate(row.createdAt)}</td>
            <td className="relative px-3 py-3 text-right" onClick={(event) => event.stopPropagation()}>
              <ActionMenu tab="categories" row={row} {...props} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function CategoryIcon({ value }: { value: string }) {
  const trimmed = value.trim();
  if (!trimmed) return <span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-400"><FaImage /></span>;
  if (/^https?:\/\//i.test(trimmed)) return <Image src={trimmed} alt="Category icon" width={36} height={36} unoptimized className="h-9 w-9 rounded-lg object-cover" />;
  return <span className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg bg-blue-50 px-2 text-lg text-blue-700">{trimmed}</span>;
}

function formatRelativeDate(value: string) {
  const time = new Date(value).getTime();
  if (!Number.isFinite(time)) return "—";
  const seconds = Math.max(0, Math.floor((Date.now() - time) / 1000));
  if (seconds < 10) return "now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(new Date(time));
}

function EmptyTableState({ icon: Icon, title, description }: { icon: typeof FaFolder; title: string; description: string }) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center px-6 py-12 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-2xl text-slate-400"><Icon /></span>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>
    </div>
  );
}

function StatusPill({ status }: { status: Status }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${statusColor[status]}`}>{filterLabel[status]}</span>;
}

function ActionMenu({ tab, row, openMenuId, setOpenMenuId, setConfirmAction, runWithProcessing, updateRowStatus, deleteRow, setActiveCategory, setCategoryModal, setCategoryErrors }: TableCommonProps & { tab: CourseAdminTab; row: Row }) {
  const itemName = tabSingular[tab];
  const kind = kindFromTab(tab);

  return (
    <>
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
          {tab === "categories" ? (
            <button
              type="button"
              onClick={() => {
                setActiveCategory?.(row as CategoryRow);
                setOpenMenuId(null);
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-blue-600 hover:bg-blue-50"
            >
              <FaEye /> View
            </button>
          ) : (
            <Link href={`/dashboard/admin/courses/view/${kind}/${row.id}`} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-blue-600 hover:bg-blue-50">
              <FaEye /> View
            </Link>
          )}
          {tab === "categories" ? (
            <button
              type="button"
              onClick={() => {
                const category = row as CategoryRow;
                setCategoryErrors?.({});
                setCategoryModal?.({ id: category.id, name: category.name, slug: category.slug, icon: category.icon, status: category.status, totalCourses: category.totalCourses, totalClasses: category.totalClasses });
                setOpenMenuId(null);
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-emerald-600 hover:bg-emerald-50"
            >
              <FaRegEdit /> Edit
            </button>
          ) : (
            <Link href={`/dashboard/admin/courses/edit/${kind}/${row.id}`} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-emerald-600 hover:bg-emerald-50">
              <FaRegEdit /> Edit
            </Link>
          )}
          {row.status === "trash" ? (
            <button
              type="button"
              onClick={() => {
                setConfirmAction({
                  title: `Delete ${itemName}`,
                  message: `This will permanently remove this ${itemName.toLowerCase()}. This action cannot be undone.`,
                  confirmText: "Delete",
                  tone: "danger",
                  requiredValue: "delete",
                  helperText: `Type "delete" to enable this action.`,
                  onConfirm: () => runWithProcessing(`Deleting ${itemName.toLowerCase()}...`, "danger", () => deleteRow(row.id), `${itemName} deleted successfully.`),
                });
                setOpenMenuId(null);
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-rose-600 hover:bg-rose-50"
            >
              <FaRegTrashAlt /> Delete
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setConfirmAction({
                  title: `Move ${itemName} to Trash`,
                  message: `This ${itemName.toLowerCase()} will be moved to trash and can be deleted permanently later.`,
                  confirmText: "Move to Trash",
                  tone: "warning",
                  requiredValue: "trash",
                  helperText: `Type "trash" to enable this action.`,
                  onConfirm: () => runWithProcessing(`Moving ${itemName.toLowerCase()} to trash...`, "warning", () => updateRowStatus(row.id, "trash"), `${itemName} moved to trash successfully.`),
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
    </>
  );
}
