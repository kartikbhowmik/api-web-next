"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { extractApiError } from "@/lib/api-client";
import {
  FaArrowLeft,
  FaArrowRight,
  FaAws,
  FaBook,
  FaCheck,
  FaCheckCircle,
  FaDatabase,
  FaEllipsisH,
  FaExclamationTriangle,
  FaExternalLinkAlt,
  FaFileAlt,
  FaFolder,
  FaImage,
  FaInfoCircle,
  FaLock,
  FaLockOpen,
  FaPlus,
  FaRegEdit,
  FaRegTrashAlt,
  FaSearch,
  FaSpinner,
  FaSync,
  FaTimes,
  FaTrash,
  FaVideo,
  FaYoutube,
} from "react-icons/fa";

type MainTab = "youtube" | "s3";
type Status = "Public" | "Private" | "Draft" | "Trash";
type ApiStatus = "public" | "private" | "draft" | "trash";
type YoutubeType = "Blog" | "Class" | "PYQs";
type ApiYoutubeType = "blog" | "class" | "pyqs";
type YoutubeFilter = "Total" | "Blogs" | "Classes" | "PYQs" | Status;
type YoutubePillFilter = "All" | "Blogs" | "Classes" | "PYQs" | Status;
type S3Filter = "Total" | "Contact Form" | "Thumbnail" | "User DP" | "Notes" | "Ads" | Status;
type BulkAction = "public" | "private" | "draft" | "trash" | "delete";
type OperationTone = "success" | "danger" | "warning";
type SizeUnit = "MB" | "GB";

type StorageRow = {
  id: string;
  name: string;
  source: string;
  sizeBytes: number;
  type: string;
  visibility: Status;
  createdAt: string;
  provider: "youtube" | "s3" | "local";
  youtubeId?: string;
};

type StorageApiData = {
  id: string;
  name?: string;
  key?: string;
  yt_vdo_source?: string;
  size?: number;
  provider?: "youtube" | "s3" | "local";
  category?: string;
  ytVdoType?: ApiYoutubeType;
  status?: ApiStatus;
  createdAt?: string;
  updatedAt?: string;
};

type StorageListResponse = {
  success: boolean;
  data: StorageApiData[];
  pagination?: { page: number; limit: number; total: number; pages: number };
};

type StorageMutationResponse = {
  success: boolean;
  message: string;
  data?: StorageApiData;
};

type CardDef<T extends string> = {
  label: T;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  borderClass: string;
  hoverClass: string;
  activeBgClass: string;
};

type ConfirmAction = {
  title: string;
  message: string;
  confirmText: string;
  requiredValue?: string;
  helperText?: string;
  tone: OperationTone;
  onConfirm: () => void;
};

type ToastItem = {
  id: number;
  message: string;
  tone: OperationTone;
};

type YoutubeForm = {
  name: string;
  source: string;
  extractedId: string;
  size: string;
  sizeUnit: SizeUnit;
  type: YoutubeType;
  status: Exclude<Status, "Trash">;
};

const mainTabs: { key: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "youtube", label: "Youtube", icon: FaYoutube },
  { key: "s3", label: "AWS S3", icon: FaAws },
];
const validTabs = new Set<MainTab>(mainTabs.map((tab) => tab.key));

const youtubeCards: CardDef<YoutubeFilter>[] = [
  { label: "Total", icon: FaFolder, colorClass: "text-blue-500", borderClass: "border-blue-500", hoverClass: "hover:bg-blue-500", activeBgClass: "bg-blue-500" },
  { label: "Blogs", icon: FaBook, colorClass: "text-purple-500", borderClass: "border-purple-500", hoverClass: "hover:bg-purple-500", activeBgClass: "bg-purple-500" },
  { label: "Classes", icon: FaVideo, colorClass: "text-emerald-500", borderClass: "border-emerald-500", hoverClass: "hover:bg-emerald-500", activeBgClass: "bg-emerald-500" },
  { label: "PYQs", icon: FaFileAlt, colorClass: "text-amber-500", borderClass: "border-amber-500", hoverClass: "hover:bg-amber-500", activeBgClass: "bg-amber-500" },
  { label: "Public", icon: FaLockOpen, colorClass: "text-cyan-500", borderClass: "border-cyan-500", hoverClass: "hover:bg-cyan-500", activeBgClass: "bg-cyan-500" },
  { label: "Private", icon: FaLock, colorClass: "text-indigo-500", borderClass: "border-indigo-500", hoverClass: "hover:bg-indigo-500", activeBgClass: "bg-indigo-500" },
  { label: "Draft", icon: FaRegEdit, colorClass: "text-orange-500", borderClass: "border-orange-500", hoverClass: "hover:bg-orange-500", activeBgClass: "bg-orange-500" },
  { label: "Trash", icon: FaTrash, colorClass: "text-rose-500", borderClass: "border-rose-500", hoverClass: "hover:bg-rose-500", activeBgClass: "bg-rose-500" },
];

const youtubePills: YoutubePillFilter[] = ["All", "Blogs", "Classes", "PYQs", "Public", "Private", "Draft", "Trash"];

const s3Cards: CardDef<S3Filter>[] = [
  { label: "Total", icon: FaFolder, colorClass: "text-blue-500", borderClass: "border-blue-500", hoverClass: "hover:bg-blue-500", activeBgClass: "bg-blue-500" },
  { label: "Contact Form", icon: FaFileAlt, colorClass: "text-purple-500", borderClass: "border-purple-500", hoverClass: "hover:bg-purple-500", activeBgClass: "bg-purple-500" },
  { label: "Thumbnail", icon: FaImage, colorClass: "text-emerald-500", borderClass: "border-emerald-500", hoverClass: "hover:bg-emerald-500", activeBgClass: "bg-emerald-500" },
  { label: "User DP", icon: FaImage, colorClass: "text-cyan-500", borderClass: "border-cyan-500", hoverClass: "hover:bg-cyan-500", activeBgClass: "bg-cyan-500" },
  { label: "Notes", icon: FaFileAlt, colorClass: "text-amber-500", borderClass: "border-amber-500", hoverClass: "hover:bg-amber-500", activeBgClass: "bg-amber-500" },
  { label: "Ads", icon: FaVideo, colorClass: "text-rose-500", borderClass: "border-rose-500", hoverClass: "hover:bg-rose-500", activeBgClass: "bg-rose-500" },
  { label: "Public", icon: FaLockOpen, colorClass: "text-cyan-500", borderClass: "border-cyan-500", hoverClass: "hover:bg-cyan-500", activeBgClass: "bg-cyan-500" },
  { label: "Private", icon: FaLock, colorClass: "text-indigo-500", borderClass: "border-indigo-500", hoverClass: "hover:bg-indigo-500", activeBgClass: "bg-indigo-500" },
  { label: "Draft", icon: FaRegEdit, colorClass: "text-orange-500", borderClass: "border-orange-500", hoverClass: "hover:bg-orange-500", activeBgClass: "bg-orange-500" },
  { label: "Trash", icon: FaTrash, colorClass: "text-rose-500", borderClass: "border-rose-500", hoverClass: "hover:bg-rose-500", activeBgClass: "bg-rose-500" },
];

const statusToApiStatus: Record<Status, ApiStatus> = { Public: "public", Private: "private", Draft: "draft", Trash: "trash" };
const apiStatusToStatus: Record<ApiStatus, Status> = { public: "Public", private: "Private", draft: "Draft", trash: "Trash" };
const youtubeTypeToApi: Record<YoutubeType, ApiYoutubeType> = { Blog: "blog", Class: "class", PYQs: "pyqs" };
const apiYoutubeTypeToType: Record<ApiYoutubeType, YoutubeType> = { blog: "Blog", class: "Class", pyqs: "PYQs" };

const categoryLabels: Record<string, string> = {
  contact_form: "Contact Form",
  thumbnail: "Thumbnail",
  user_dp: "User DP",
  notes: "Notes",
  ad: "Ads",
  youtube_video: "Youtube",
};

const statusColors: Record<Status, string> = {
  Public: "text-emerald-600",
  Private: "text-indigo-600",
  Draft: "text-orange-500",
  Trash: "text-rose-600",
};

const typeColors: Record<string, string> = {
  Blog: "text-purple-600",
  Class: "text-emerald-600",
  PYQs: "text-amber-600",
  "Contact Form": "text-purple-600",
  Thumbnail: "text-emerald-600",
  "User DP": "text-cyan-600",
  Notes: "text-amber-600",
  Ads: "text-rose-600",
};

const defaultYoutubeForm: YoutubeForm = {
  name: "",
  source: "",
  extractedId: "",
  size: "",
  sizeUnit: "MB",
  type: "Blog",
  status: "Draft",
};

function mapStorageToRow(item: StorageApiData): StorageRow {
  const isYoutube = item.provider === "youtube" || item.category === "youtube_video";
  const source = item.yt_vdo_source || item.key || "";
  const apiType = item.ytVdoType && item.ytVdoType in apiYoutubeTypeToType ? item.ytVdoType : undefined;
  return {
    id: item.id,
    name: item.name || "Untitled storage item",
    source,
    sizeBytes: Number(item.size || 0),
    type: isYoutube ? (apiType ? apiYoutubeTypeToType[apiType] : "Blog") : categoryLabels[item.category || ""] || item.category || "File",
    visibility: item.status && item.status in apiStatusToStatus ? apiStatusToStatus[item.status] : "Draft",
    createdAt: item.createdAt || item.updatedAt || new Date().toISOString(),
    provider: isYoutube ? "youtube" : item.provider || "s3",
    youtubeId: isYoutube ? extractYoutubeId(source) || undefined : undefined,
  };
}

function extractYoutubeId(value: string) {
  const input = value.trim();
  if (!input) return "";
  const plainId = /^[a-zA-Z0-9_-]{11}$/.test(input) ? input : "";
  if (plainId) return plainId;

  try {
    const url = new URL(input);
    if (url.hostname.includes("youtu.be")) return url.pathname.split("/").filter(Boolean)[0] || "";
    if (url.searchParams.get("v")) return url.searchParams.get("v") || "";
    const embedMatch = url.pathname.match(/\/(embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
    if (embedMatch) return embedMatch[2];
  } catch {
    const match = input.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([a-zA-Z0-9_-]{11})/);
    return match?.[1] || "";
  }

  return "";
}

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let size = bytes;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }
  return `${size >= 10 || unitIndex === 0 ? size.toFixed(0) : size.toFixed(1)} ${units[unitIndex]}`;
}

function formatRelativeTime(value: string) {
  const date = new Date(value);
  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (!Number.isFinite(diffSeconds) || diffSeconds < 30) return "now";
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 2592000) return `${Math.floor(diffSeconds / 86400)}d ago`;
  if (diffSeconds < 31536000) return `${Math.floor(diffSeconds / 2592000)}mo ago`;
  return `${Math.floor(diffSeconds / 31536000)}y ago`;
}

function getYoutubeEmbedUrl(row: StorageRow) {
  const id = row.youtubeId || extractYoutubeId(row.source);
  return id ? `https://www.youtube.com/watch?v=${id}` : row.source;
}

export default function UploadsAdminPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab") as MainTab | null;
  const activeTab = tabParam && validTabs.has(tabParam) ? tabParam : "youtube";

  const [youtubeRows, setYoutubeRows] = useState<StorageRow[]>([]);
  const [s3Rows, setS3Rows] = useState<StorageRow[]>([]);
  const [youtubeLoaded, setYoutubeLoaded] = useState(false);
  const [s3Loaded, setS3Loaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [youtubeCardFilter, setYoutubeCardFilter] = useState<YoutubeFilter>("Total");
  const [youtubePillFilter, setYoutubePillFilter] = useState<YoutubePillFilter>("All");
  const [s3CardFilter, setS3CardFilter] = useState<S3Filter>("Total");
  const [s3PillFilter, setS3PillFilter] = useState<S3Filter>("Total");
  const [searchTerm, setSearchTerm] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [processing, setProcessing] = useState<{ label: string; tone: OperationTone; done?: boolean } | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [confirmInput, setConfirmInput] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [youtubeForm, setYoutubeForm] = useState<YoutubeForm>(defaultYoutubeForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof YoutubeForm, string>>>({});

  const activeRows = activeTab === "youtube" ? youtubeRows : s3Rows;

  const pushToast = useCallback((message: string, tone: OperationTone = "success") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), 2800);
  }, []);

  const playDoneSound = useCallback(() => {
    void (async () => {
      try {
        const response = await fetch(`/api/v1/s3/get-file?key=${encodeURIComponent("public/audios/done.mp3")}`);
        if (!response.ok) return;
        const data = (await response.json()) as { url?: string };
        if (!data.url) return;
        const audio = new Audio(data.url);
        audio.volume = 0.45;
        await audio.play();
      } catch {
        // Browser autoplay rules or unavailable audio should not block completion UI.
      }
    })();
  }, []);

  const finishProcessing = useCallback(
    (label: string, tone: OperationTone = "success") => {
      playDoneSound();
      setProcessing({ label, tone, done: true });
      window.setTimeout(() => setProcessing(null), 1100);
    },
    [playDoneSound],
  );

  const loadStorage = useCallback(
    async (tab: MainTab = activeTab, { showLoader = true, successMessage }: { showLoader?: boolean; successMessage?: string } = {}) => {
      if (showLoader) setLoading(true);
      try {
        const response = await axios.get<StorageListResponse>("/api/v1/admin/storage", {
          params: {
            limit: 100,
            page: 1,
            provider: tab === "youtube" ? "youtube" : "s3",
          },
        });
        const rows = response.data.data.map(mapStorageToRow);
        if (tab === "youtube") {
          setYoutubeRows(rows.filter((row) => row.provider === "youtube"));
          setYoutubeLoaded(true);
        } else {
          setS3Rows(rows.filter((row) => row.provider !== "youtube"));
          setS3Loaded(true);
        }
        if (successMessage) pushToast(successMessage);
      } catch (error) {
        const apiError = extractApiError(error);
        pushToast(apiError.message, "danger");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [activeTab, pushToast],
  );

  useEffect(() => {
    const shouldLoad = activeTab === "youtube" ? !youtubeLoaded : !s3Loaded;
    if (shouldLoad) void loadStorage(activeTab);
  }, [activeTab, loadStorage, s3Loaded, youtubeLoaded]);

  useEffect(() => {
    setCurrentPage(1);
    setMenuOpenId(null);
    setSelectedIds(new Set());
  }, [activeTab]);

  const switchTab = (tab: MainTab) => {
    const params = new URLSearchParams(searchParams.toString());
    if (tab === "youtube") params.delete("tab");
    else params.set("tab", tab);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setSearchTerm("");
    setMenuOpenId(null);
    setCurrentPage(1);
    setSelectedIds(new Set());
    if (activeTab === "youtube") {
      setYoutubeCardFilter("Total");
      setYoutubePillFilter("All");
    } else {
      setS3CardFilter("Total");
      setS3PillFilter("Total");
    }
    void loadStorage(activeTab, { showLoader: false, successMessage: `${activeTab === "youtube" ? "Youtube" : "AWS S3"} storage refreshed successfully.` });
  };

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return activeRows.filter((row) => {
      const matchesSearch = q.length === 0 || [row.name, row.source, row.type, row.visibility, formatBytes(row.sizeBytes), formatRelativeTime(row.createdAt)].some((v) => v.toLowerCase().includes(q));

      if (activeTab === "youtube") {
        const matchYoutube = (filter: YoutubeFilter | YoutubePillFilter) =>
          filter === "Total" ||
          filter === "All" ||
          (filter === "Blogs" && row.type === "Blog") ||
          (filter === "Classes" && row.type === "Class") ||
          row.type === filter ||
          row.visibility === filter;
        return matchesSearch && matchYoutube(youtubeCardFilter) && matchYoutube(youtubePillFilter);
      }

      return matchesSearch && (s3CardFilter === "Total" || row.type === s3CardFilter || row.visibility === s3CardFilter) && (s3PillFilter === "Total" || row.type === s3PillFilter || row.visibility === s3PillFilter);
    });
  }, [activeRows, activeTab, searchTerm, s3CardFilter, s3PillFilter, youtubeCardFilter, youtubePillFilter]);

  const counts = useMemo(() => {
    const y = {
      Total: youtubeRows.length,
      Blogs: youtubeRows.filter((r) => r.type === "Blog").length,
      Classes: youtubeRows.filter((r) => r.type === "Class").length,
      PYQs: youtubeRows.filter((r) => r.type === "PYQs").length,
      Public: youtubeRows.filter((r) => r.visibility === "Public").length,
      Private: youtubeRows.filter((r) => r.visibility === "Private").length,
      Draft: youtubeRows.filter((r) => r.visibility === "Draft").length,
      Trash: youtubeRows.filter((r) => r.visibility === "Trash").length,
    } satisfies Record<YoutubeFilter, number>;
    const s = {
      Total: s3Rows.length,
      "Contact Form": s3Rows.filter((r) => r.type === "Contact Form").length,
      Thumbnail: s3Rows.filter((r) => r.type === "Thumbnail").length,
      "User DP": s3Rows.filter((r) => r.type === "User DP").length,
      Notes: s3Rows.filter((r) => r.type === "Notes").length,
      Ads: s3Rows.filter((r) => r.type === "Ads").length,
      Public: s3Rows.filter((r) => r.visibility === "Public").length,
      Private: s3Rows.filter((r) => r.visibility === "Private").length,
      Draft: s3Rows.filter((r) => r.visibility === "Draft").length,
      Trash: s3Rows.filter((r) => r.visibility === "Trash").length,
    } satisfies Record<S3Filter, number>;
    return { y, s };
  }, [s3Rows, youtubeRows]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = filteredRows.slice((safePage - 1) * perPage, safePage * perPage);
  const selectedVisibleCount = paginatedRows.filter((row) => selectedIds.has(row.id)).length;
  const pageButtons = Array.from({ length: totalPages }, (_, idx) => idx + 1).filter((num) => num === 1 || num === totalPages || Math.abs(num - safePage) <= 1);

  const updateLocalRows = (updater: (rows: StorageRow[]) => StorageRow[]) => {
    if (activeTab === "youtube") setYoutubeRows(updater);
    else setS3Rows(updater);
  };

  const updateStorageStatus = async (rowId: string, status: Status) => {
    setProcessing({ label: `Changing item to ${status.toLowerCase()}...`, tone: status === "Trash" ? "warning" : "success" });
    try {
      const response = await axios.patch<StorageMutationResponse>(`/api/v1/admin/storage/${rowId}`, { status: statusToApiStatus[status] });
      const updated = response.data.data ? mapStorageToRow(response.data.data) : null;
      updateLocalRows((prev) => prev.map((item) => (item.id === rowId ? updated || { ...item, visibility: status } : item)));
      pushToast(response.data.message || `Storage item changed to ${status.toLowerCase()} successfully.`, status === "Trash" ? "warning" : "success");
      finishProcessing("Storage status updated", status === "Trash" ? "warning" : "success");
    } catch (error) {
      const apiError = extractApiError(error);
      pushToast(apiError.message, "danger");
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const deleteStorage = async (rowId: string) => {
    setProcessing({ label: "Deleting storage item...", tone: "danger" });
    try {
      const response = await axios.delete<{ success: boolean; message: string }>(`/api/v1/admin/storage/${rowId}`);
      updateLocalRows((prev) => prev.filter((item) => item.id !== rowId));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(rowId);
        return next;
      });
      pushToast(response.data.message || "Storage item deleted successfully.", "danger");
      finishProcessing("Storage item deleted", "danger");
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
    setProcessing({ label: isDelete ? "Deleting selected storage items..." : `Updating selected storage items to ${action}...`, tone });
    try {
      const response = await axios.post<{ success: boolean; message: string; status?: ApiStatus }>("/api/v1/admin/storage/bulk", {
        ids,
        action: isDelete ? "delete" : "status",
        status: isDelete ? undefined : action,
      });
      if (isDelete) updateLocalRows((prev) => prev.filter((item) => !ids.includes(item.id)));
      else {
        const nextStatus = apiStatusToStatus[action as ApiStatus];
        updateLocalRows((prev) => prev.map((item) => (ids.includes(item.id) ? { ...item, visibility: nextStatus } : item)));
      }
      setSelectedIds(new Set());
      pushToast(response.data.message || "Bulk action completed successfully.", tone);
      finishProcessing("Done", tone);
    } catch (error) {
      const apiError = extractApiError(error);
      pushToast(apiError.message, "danger");
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const openBulkConfirm = (action: BulkAction) => {
    const count = selectedIds.size;
    if (!count) return;
    const isDelete = action === "delete";
    const label = isDelete ? "Delete" : action === "trash" ? "Move to Trash" : `Set ${action[0].toUpperCase()}${action.slice(1)}`;
    setConfirmInput("");
    setConfirmAction({
      title: `${label} ${count} Storage Item${count === 1 ? "" : "s"}`,
      message: isDelete ? "This permanently deletes the selected storage records. This action cannot be undone." : `Selected storage items will be changed to ${action}.`,
      confirmText: label,
      requiredValue: isDelete ? "delete" : action === "trash" ? "trash" : "confirm",
      helperText: `Type ${isDelete ? "delete" : action === "trash" ? "trash" : "confirm"} to continue`,
      tone: isDelete ? "danger" : action === "trash" ? "warning" : "success",
      onConfirm: () => {
        void runBulkAction(action);
      },
    });
  };

  const validateYoutubeForm = () => {
    const errors: Partial<Record<keyof YoutubeForm, string>> = {};
    const size = Number(youtubeForm.size);
    if (youtubeForm.name.trim().length < 2) errors.name = "Name must be at least 2 characters.";
    if (!youtubeForm.source.trim()) errors.source = "Paste a YouTube video link.";
    if (!youtubeForm.extractedId) errors.extractedId = "Extract a valid YouTube video ID first.";
    if (!Number.isFinite(size) || size <= 0) errors.size = "Enter a valid file size.";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const saveYoutubeVideo = async () => {
    if (!validateYoutubeForm()) return;
    const sizeBytes = Math.round(Number(youtubeForm.size) * (youtubeForm.sizeUnit === "GB" ? 1024 ** 3 : 1024 ** 2));
    setProcessing({ label: "Saving YouTube video...", tone: "success" });
    try {
      await axios.post<StorageMutationResponse>("/api/v1/admin/storage", {
        name: youtubeForm.name.trim(),
        yt_vdo_source: youtubeForm.source.trim(),
        size: sizeBytes,
        provider: "youtube",
        category: "youtube_video",
        ytVdoType: youtubeTypeToApi[youtubeForm.type],
        status: statusToApiStatus[youtubeForm.status],
      });
      setCreateOpen(false);
      setYoutubeForm(defaultYoutubeForm);
      setFormErrors({});
      await loadStorage("youtube", { showLoader: false });
      pushToast("YouTube video saved successfully.");
      finishProcessing("YouTube video saved", "success");
    } catch (error) {
      const apiError = extractApiError(error);
      pushToast(apiError.message, "danger");
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const extractCurrentYoutubeId = () => {
    const extractedId = extractYoutubeId(youtubeForm.source);
    setYoutubeForm((prev) => ({ ...prev, extractedId }));
    setFormErrors((prev) => ({ ...prev, extractedId: extractedId ? undefined : "Could not extract a valid YouTube video ID." }));
  };

  const toggleVisibleRows = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      paginatedRows.forEach((row) => {
        if (checked) next.add(row.id);
        else next.delete(row.id);
      });
      return next;
    });
  };

  return (
    <section className="p-2 sm:p-4" onClick={() => setMenuOpenId(null)}>
      <nav className="border-b border-gray-200">
        <div className="flex gap-6 overflow-x-auto">
          {mainTabs.map((tab) => {
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  switchTab(tab.key);
                }}
                className={`cursor-pointer whitespace-nowrap border-b-2 px-1 py-3 text-sm font-medium transition-all duration-300 ${
                  activeTab === tab.key ? (tab.key === "youtube" ? "border-orange-500 text-orange-500" : "border-emerald-500 text-emerald-600") : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
                aria-pressed={activeTab === tab.key}
              >
                <span className="inline-flex items-center gap-2">
                  <TabIcon className="text-base" />
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="mt-6 space-y-5">
        <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {(activeTab === "youtube" ? youtubeCards : s3Cards).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === "youtube" ? youtubeCardFilter === item.label : s3CardFilter === item.label;
            const value = activeTab === "youtube" ? counts.y[item.label as YoutubeFilter] : counts.s[item.label as S3Filter];
            return (
              <article
                key={item.label}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentPage(1);
                  if (activeTab === "youtube") {
                    setYoutubeCardFilter(item.label as YoutubeFilter);
                    setYoutubePillFilter(item.label === "Total" ? "All" : (item.label as YoutubePillFilter));
                  } else {
                    setS3CardFilter(item.label as S3Filter);
                    setS3PillFilter(item.label as S3Filter);
                  }
                }}
                className="group min-w-[200px] cursor-pointer rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className={`text-sm font-medium ${item.colorClass}`}>{item.label}</h3>
                  <Icon className={`text-lg ${item.colorClass}`} />
                </div>
                <p className={`text-2xl font-bold ${isActive ? "text-gray-900" : item.colorClass}`}>{value}</p>
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={(e) => { e.stopPropagation(); handleRefresh(); }} disabled={refreshing} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-blue-500 text-blue-500 transition-colors hover:bg-blue-500 hover:text-white disabled:cursor-wait disabled:opacity-70" title="Refresh">
            <FaSync className={refreshing ? "animate-spin" : ""} />
          </button>
          {(activeTab === "youtube" ? youtubePills : s3Cards.map((s) => s.label)).map((pill) => {
            const active = activeTab === "youtube" ? youtubePillFilter === pill : s3PillFilter === pill;
            const def = (activeTab === "youtube" ? youtubeCards : s3Cards).find((d) => d.label === (pill === "All" ? "Total" : pill))!;
            return (
              <button
                key={pill}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentPage(1);
                  if (activeTab === "youtube") {
                    setYoutubePillFilter(pill as YoutubePillFilter);
                    setYoutubeCardFilter(pill === "All" ? "Total" : (pill as YoutubeFilter));
                  } else {
                    setS3PillFilter(pill as S3Filter);
                    setS3CardFilter(pill as S3Filter);
                  }
                }}
                className={`h-8 cursor-pointer rounded border px-4 text-sm font-semibold transition-colors ${active ? `${def.borderClass} ${def.activeBgClass} text-white` : `${def.borderClass} ${def.colorClass} ${def.hoverClass} hover:text-white`}`}
              >
                {pill}
              </button>
            );
          })}
        </div>

        {activeTab === "youtube" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">Bulk actions</p>
                <p className="text-xs text-slate-500">{selectedIds.size} YouTube item{selectedIds.size === 1 ? "" : "s"} selected.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(["public", "private", "draft", "trash", "delete"] as BulkAction[]).map((action) => (
                  <button
                    key={action}
                    type="button"
                    disabled={!selectedIds.size || Boolean(processing)}
                    onClick={() => openBulkConfirm(action)}
                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold capitalize transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      action === "delete"
                        ? "bg-rose-600 text-white hover:bg-rose-700"
                        : action === "trash"
                          ? "bg-orange-100 text-orange-700 hover:bg-orange-200"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {action}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (activeTab === "youtube") setCreateOpen(true);
              }}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded border border-gray-800 px-4 text-sm text-gray-900 transition-colors hover:bg-gray-900 hover:text-white"
            >
              <FaPlus /> {activeTab === "youtube" ? "Create" : "Upload"}
            </button>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <div className="flex w-full items-center sm:w-auto">
              <input value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setCurrentPage(1); }} placeholder="Search..." className="h-9 w-full rounded-l border border-gray-300 px-3 text-sm outline-none focus:border-orange-400 sm:w-80" />
              <button className="flex h-9 w-10 cursor-pointer items-center justify-center rounded-r border border-l-0 border-gray-300 text-gray-700 hover:bg-gray-100"><FaSearch /></button>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              Show
              <select value={perPage} onChange={(event) => { setPerPage(Number(event.target.value)); setCurrentPage(1); }} className="h-9 rounded border border-gray-300 bg-white px-2 text-sm font-semibold text-slate-700 outline-none focus:border-orange-400">
                {[10, 20, 50, 100].map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
              rows
            </label>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[1120px] border-collapse text-xs">
            <thead>
              <tr className="bg-orange-100 text-left text-slate-800">
                {activeTab === "youtube" && (
                  <th className="border border-slate-300 px-4 py-3 text-center">
                    <input type="checkbox" checked={paginatedRows.length > 0 && selectedVisibleCount === paginatedRows.length} onChange={(event) => toggleVisibleRows(event.target.checked)} aria-label="Select visible rows" />
                  </th>
                )}
                <th className="border border-slate-300 px-4 py-3 text-center">Serial No</th>
                <th className="border border-slate-300 px-4 py-3">Name</th>
                <th className="border border-slate-300 px-4 py-3">Source</th>
                <th className="border border-slate-300 px-4 py-3">Size</th>
                <th className="border border-slate-300 px-4 py-3">Date</th>
                <th className="border border-slate-300 px-4 py-3">Type</th>
                <th className="border border-slate-300 px-4 py-3">Status</th>
                <th className="border border-slate-300 px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={activeTab === "youtube" ? 9 : 8} className="border border-slate-200 px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-500"><FaSpinner className="animate-spin text-3xl text-orange-500" /><p className="font-semibold">Loading storage data...</p></div>
                  </td>
                </tr>
              ) : paginatedRows.length ? (
                paginatedRows.map((row, idx) => (
                  <tr key={row.id} className="transition-colors hover:bg-slate-50">
                    {activeTab === "youtube" && (
                      <td className="border border-slate-300 px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(row.id)}
                          onChange={(event) => {
                            setSelectedIds((prev) => {
                              const next = new Set(prev);
                              if (event.target.checked) next.add(row.id);
                              else next.delete(row.id);
                              return next;
                            });
                          }}
                          aria-label={`Select ${row.name}`}
                        />
                      </td>
                    )}
                    <td className="border border-slate-300 px-4 py-3 text-center">{String((safePage - 1) * perPage + idx + 1).padStart(2, "0")}</td>
                    <td className="border border-slate-300 px-4 py-3 font-medium text-gray-800">{row.name}</td>
                    <td className="border border-slate-300 px-4 py-3">
                      {row.provider === "youtube" ? (
                        <a href={getYoutubeEmbedUrl(row)} target="_blank" rel="noreferrer" className="cursor-pointer text-blue-600 hover:underline">{row.youtubeId || row.source}</a>
                      ) : (
                        <button className="cursor-pointer text-blue-600 hover:underline">{row.source}</button>
                      )}
                    </td>
                    <td className="border border-slate-300 px-4 py-3 text-gray-700">{formatBytes(row.sizeBytes)}</td>
                    <td className="border border-slate-300 px-4 py-3 text-gray-600">{formatRelativeTime(row.createdAt)}</td>
                    <td className={`border border-slate-300 px-4 py-3 font-semibold ${typeColors[row.type] ?? "text-gray-700"}`}>{row.type}</td>
                    <td className={`border border-slate-300 px-4 py-3 font-semibold ${statusColors[row.visibility]}`}>{row.visibility}</td>
                    <td className="relative border border-slate-300 px-4 py-3 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setMenuOpenId((prev) => (prev === row.id ? null : row.id));
                        }}
                        className="inline-flex cursor-pointer items-center justify-center p-1 text-gray-700 transition-colors hover:text-orange-600"
                        title="More actions"
                      >
                        <FaEllipsisH />
                      </button>
                      {menuOpenId === row.id && (
                        <div className={`absolute right-5 z-20 min-w-[150px] rounded border border-gray-200 bg-white p-1 shadow-lg ${idx >= paginatedRows.length - 2 ? "bottom-10" : "top-10"}`}>
                          <a href={row.provider === "youtube" ? getYoutubeEmbedUrl(row) : row.source} target="_blank" rel="noreferrer" className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs hover:bg-gray-100"><FaExternalLinkAlt className="text-emerald-600" />Open</a>
                          <button className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs hover:bg-gray-100"><FaRegEdit className="text-blue-600" />Edit</button>
                          {row.visibility === "Trash" ? (
                            <button
                              onClick={() => {
                                setConfirmAction({
                                  title: "Delete Storage Item",
                                  message: "This storage record will be permanently deleted. This action cannot be undone.",
                                  confirmText: "Delete",
                                  requiredValue: "delete",
                                  helperText: "Type delete to continue",
                                  tone: "danger",
                                  onConfirm: () => { void deleteStorage(row.id); },
                                });
                                setMenuOpenId(null);
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs text-rose-600 hover:bg-rose-50"
                            >
                              <FaRegTrashAlt />Delete
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setConfirmAction({
                                  title: "Move Storage Item to Trash",
                                  message: "This storage record will be moved to trash and can be deleted permanently later.",
                                  confirmText: "Move to Trash",
                                  tone: "warning",
                                  onConfirm: () => { void updateStorageStatus(row.id, "Trash"); },
                                });
                                setMenuOpenId(null);
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs text-orange-600 hover:bg-orange-50"
                            >
                              <FaTrash />Trash
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={activeTab === "youtube" ? 9 : 8} className="border border-slate-200 px-4 py-16">
                    <div className="mx-auto flex max-w-md flex-col items-center text-center">
                      <span className="grid h-16 w-16 place-items-center rounded-full bg-orange-50 text-3xl text-orange-500"><FaDatabase /></span>
                      <h3 className="mt-5 text-lg font-bold text-slate-900">No storage data found</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-500">Try changing the search/filter options or create a new YouTube storage record to populate this table.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 pt-2 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-slate-600 sm:text-sm">Showing <b>{filteredRows.length === 0 ? 0 : (safePage - 1) * perPage + 1}-{Math.min(safePage * perPage, filteredRows.length)}</b> records out-of <b>{filteredRows.length}</b>.</span>
          {totalPages > 1 && (
            <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1">
              <button disabled={safePage === 1} onClick={(e) => { e.stopPropagation(); setCurrentPage((p) => Math.max(1, p - 1)); }} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors hover:bg-orange-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"><FaArrowLeft /></button>
              {pageButtons.map((pageNo, idx) => (
                <button key={`${pageNo}-${idx}`} onClick={(e) => { e.stopPropagation(); setCurrentPage(pageNo); }} className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-orange-400 font-semibold transition-colors ${pageNo === safePage ? "bg-orange-500 text-white" : "bg-white text-orange-500 hover:bg-orange-500 hover:text-white"}`}>{pageNo}</button>
              ))}
              <button disabled={safePage === totalPages} onClick={(e) => { e.stopPropagation(); setCurrentPage((p) => Math.min(totalPages, p + 1)); }} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors hover:bg-orange-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"><FaArrowRight /></button>
            </div>
          )}
        </div>
      </div>

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="admin-confirm-card flex h-[80vh] w-full max-w-[80vw] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5 max-md:max-w-[96vw]">
            <div className="flex items-center justify-between bg-gradient-to-r from-orange-500 to-red-600 px-6 py-5 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/75">Youtube Storage</p>
                <h3 className="mt-2 text-xl font-bold">Create YouTube Video</h3>
              </div>
              <button type="button" onClick={() => setCreateOpen(false)} className="cursor-pointer rounded-full bg-white/15 p-2 hover:bg-white/25"><FaTimes /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
                <div className="space-y-5">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Name</label>
                    <input value={youtubeForm.name} onChange={(event) => { setYoutubeForm((prev) => ({ ...prev, name: event.target.value })); setFormErrors((prev) => ({ ...prev, name: undefined })); }} placeholder="Video title" className={`mt-2 h-11 w-full rounded-2xl border px-4 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100 ${formErrors.name ? "border-rose-500" : "border-slate-300"}`} />
                    {formErrors.name && <p className="mt-1 text-xs text-rose-600">{formErrors.name}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Source</label>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                      <input value={youtubeForm.source} onChange={(event) => { setYoutubeForm((prev) => ({ ...prev, source: event.target.value, extractedId: "" })); setFormErrors((prev) => ({ ...prev, source: undefined, extractedId: undefined })); }} placeholder="https://www.youtube.com/watch?v=..." className={`h-11 flex-1 rounded-2xl border px-4 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100 ${formErrors.source ? "border-rose-500" : "border-slate-300"}`} />
                      <button type="button" onClick={extractCurrentYoutubeId} className="h-11 cursor-pointer rounded-2xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800">Extract</button>
                    </div>
                    {formErrors.source && <p className="mt-1 text-xs text-rose-600">{formErrors.source}</p>}
                    <div className={`mt-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${youtubeForm.extractedId ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-50 text-slate-400"}`}>
                      {youtubeForm.extractedId || "Extracted video ID will appear here"}
                    </div>
                    {formErrors.extractedId && <p className="mt-1 text-xs text-rose-600">{formErrors.extractedId}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Size</label>
                    <div className="mt-2 flex overflow-hidden rounded-2xl border border-slate-300 focus-within:border-orange-400 focus-within:ring-4 focus-within:ring-orange-100">
                      <input type="number" min="0" step="0.01" value={youtubeForm.size} onChange={(event) => { setYoutubeForm((prev) => ({ ...prev, size: event.target.value })); setFormErrors((prev) => ({ ...prev, size: undefined })); }} placeholder="125" className="h-11 flex-1 px-4 text-sm outline-none" />
                      <select value={youtubeForm.sizeUnit} onChange={(event) => setYoutubeForm((prev) => ({ ...prev, sizeUnit: event.target.value as SizeUnit }))} className="border-l border-slate-300 bg-slate-50 px-4 text-sm font-semibold outline-none">
                        <option>MB</option>
                        <option>GB</option>
                      </select>
                    </div>
                    {formErrors.size && <p className="mt-1 text-xs text-rose-600">{formErrors.size}</p>}
                  </div>
                </div>
                <div className="space-y-5 rounded-3xl bg-slate-50 p-5">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Type</label>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(["Blog", "Class", "PYQs"] as YoutubeType[]).map((type) => (
                        <button key={type} type="button" onClick={() => setYoutubeForm((prev) => ({ ...prev, type }))} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition ${youtubeForm.type === type ? "border-orange-500 bg-orange-500 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-orange-300"}`}>{type}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Status</label>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(["Public", "Private", "Draft"] as Exclude<Status, "Trash">[]).map((status) => (
                        <button key={status} type="button" onClick={() => setYoutubeForm((prev) => ({ ...prev, status }))} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition ${youtubeForm.status === status ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"}`}>{status}</button>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
                    <div className="mb-2 flex items-center gap-2 font-bold"><FaInfoCircle /> Secure API save</div>
                    <p className="leading-6">The selected size is converted to bytes before storage so future analytics can calculate totals reliably.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-2 border-t border-slate-200 p-5 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setCreateOpen(false)} className="cursor-pointer rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={() => void saveYoutubeVideo()} disabled={Boolean(processing)} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-600 disabled:cursor-wait disabled:opacity-70">
                {processing ? <FaSpinner className="animate-spin" /> : <FaCheck />} Save
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmAction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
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
                  <input value={confirmInput} onChange={(event) => setConfirmInput(event.target.value)} autoFocus placeholder={confirmAction.requiredValue} className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm font-semibold outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
                </div>
              )}
              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => { setConfirmAction(null); setConfirmInput(""); }} className="cursor-pointer rounded-full border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">Cancel</button>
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
              <span className={`admin-success-check grid h-16 w-16 place-items-center rounded-full text-2xl text-white ${processing.tone === "danger" ? "bg-rose-600" : processing.tone === "warning" ? "bg-orange-500" : "bg-emerald-600"}`}><FaCheck /></span>
            ) : (
              <span className="grid h-16 w-16 place-items-center rounded-full bg-slate-50 ring-1 ring-slate-100"><FaSpinner className={`animate-spin text-3xl ${processing.tone === "danger" ? "text-rose-600" : processing.tone === "warning" ? "text-orange-500" : "text-emerald-600"}`} /></span>
            )}
            <span>{processing.label}</span>
          </div>
        </div>
      )}

      <div className="pointer-events-none fixed right-4 top-4 z-[80] flex w-full max-w-sm flex-col gap-2">
        {toasts.map((toast) => (
          <div key={toast.id} className={`admin-toast relative flex items-start gap-3 rounded-2xl border bg-white px-4 py-3 text-sm font-semibold shadow-2xl transition-all duration-300 ${toast.tone === "danger" ? "border-rose-200 bg-rose-50 text-rose-800" : toast.tone === "warning" ? "border-orange-200 bg-orange-50 text-orange-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
            <span className={`mt-0.5 grid h-5 w-5 place-items-center rounded-full text-white ${toast.tone === "danger" ? "bg-rose-600" : toast.tone === "warning" ? "bg-orange-500" : "bg-emerald-600"}`}>{toast.tone === "danger" || toast.tone === "warning" ? <FaExclamationTriangle className="text-[10px]" /> : <FaCheckCircle className="text-xs" />}</span>
            {toast.message}
          </div>
        ))}
      </div>
    </section>
  );
}
