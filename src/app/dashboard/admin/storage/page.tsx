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
  FaCloudUploadAlt,
  FaCopy,
  FaEye,
  FaHourglassHalf,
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

type MainTab = "youtube" | "s3" | "ads";
type Status = "Public" | "Private" | "Draft" | "Trash";
type AdStatus = "Public" | "Draft" | "Trash" | "Expired";
type ApiStatus = "public" | "private" | "draft" | "trash";
type ApiAdStatus = "public" | "draft" | "trash" | "expired";
type YoutubeType = "Blog" | "Class" | "PYQs";
type ApiYoutubeType = "blog" | "class" | "pyqs";
type YoutubeFilter = "Total" | "Blogs" | "Classes" | "PYQs" | Status;
type YoutubePillFilter = "All" | "Blogs" | "Classes" | "PYQs" | Status;
type S3Filter = "Total" | "Contact Form" | "Thumbnail" | "User DP" | "Notes" | "Ads" | Status;
type BulkAction = "public" | "private" | "draft" | "trash" | "delete";
type AdBulkAction = "public" | "draft" | "trash" | "expire" | "active" | "delete";
type OperationTone = "success" | "danger" | "warning";
type SizeUnit = "MB" | "GB";
type S3Category = "contact_form" | "thumbnail" | "user_dp" | "notes" | "ad";

type StorageRow = {
  id: string;
  name: string;
  source: string;
  sizeBytes: number;
  type: string;
  visibility: Status;
  createdAt: string;
  provider: "youtube" | "s3" | "local";
  mimeType?: string;
  extension?: string;
  youtubeId?: string;
};

type StorageApiData = {
  id: string;
  _id?: string;
  name?: string;
  key?: string;
  yt_vdo_source?: string;
  size?: number;
  mime_type?: string;
  extension?: string;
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

type EditForm = {
  id: string;
  provider: "youtube" | "s3" | "local";
  name: string;
  source: string;
  extractedId: string;
  size: string;
  sizeUnit: SizeUnit;
  type: YoutubeType | S3Filter;
  status: Status;
  mimeType: string;
  extension: string;
};

type S3UploadDraft = {
  id: string;
  file: File;
  originalName: string;
  name: string;
  folder: string;
  category: S3Category;
  status: Exclude<Status, "Trash">;
  progress: number;
  uploadedKey?: string;
  error?: string;
};

type AdImage = {
  id: string;
  name: string;
  key: string;
  mimeType?: string;
  url?: string;
};

type AdRow = {
  id: string;
  name: string;
  link: string;
  image: AdImage | null;
  status: AdStatus;
  createdAt: string;
  updatedAt?: string;
};

type AdApiData = {
  id: string;
  _id?: string;
  name?: string;
  link?: string;
  status?: ApiAdStatus;
  image?: StorageApiData | string | null;
  createdAt?: string;
  updatedAt?: string;
};

type AdForm = {
  id?: string;
  name: string;
  link: string;
  imageId: string;
  status: AdStatus;
};

const mainTabs: { key: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "youtube", label: "Youtube", icon: FaYoutube },
  { key: "s3", label: "AWS S3", icon: FaAws },
  { key: "ads", label: "Ads", icon: FaImage },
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


type AdFilter = "Total" | AdStatus;
type AdPillFilter = "All" | AdStatus;

const adCards: CardDef<AdFilter>[] = [
  { label: "Total", icon: FaFolder, colorClass: "text-blue-500", borderClass: "border-blue-500", hoverClass: "hover:bg-blue-500", activeBgClass: "bg-blue-500" },
  { label: "Public", icon: FaLockOpen, colorClass: "text-emerald-500", borderClass: "border-emerald-500", hoverClass: "hover:bg-emerald-500", activeBgClass: "bg-emerald-500" },
  { label: "Draft", icon: FaRegEdit, colorClass: "text-orange-500", borderClass: "border-orange-500", hoverClass: "hover:bg-orange-500", activeBgClass: "bg-orange-500" },
  { label: "Trash", icon: FaTrash, colorClass: "text-rose-500", borderClass: "border-rose-500", hoverClass: "hover:bg-rose-500", activeBgClass: "bg-rose-500" },
  { label: "Expired", icon: FaHourglassHalf, colorClass: "text-slate-500", borderClass: "border-slate-500", hoverClass: "hover:bg-slate-500", activeBgClass: "bg-slate-500" },
];

const adPills: AdPillFilter[] = ["All", "Public", "Draft", "Trash", "Expired"];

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
const adStatusToApiStatus: Record<AdStatus, ApiAdStatus> = { Public: "public", Draft: "draft", Trash: "trash", Expired: "expired" };
const apiAdStatusToStatus: Record<ApiAdStatus, AdStatus> = { public: "Public", draft: "Draft", trash: "Trash", expired: "Expired" };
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

const adStatusColors: Record<AdStatus, string> = {
  Public: "text-emerald-600",
  Draft: "text-orange-500",
  Trash: "text-rose-600",
  Expired: "text-slate-500",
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

const s3CategoryOptions: Array<{ value: S3Category; label: Exclude<S3Filter, Status | "Total">; defaultFolder: string }> = [
  { value: "thumbnail", label: "Thumbnail", defaultFolder: "public/thumbnails" },
  { value: "user_dp", label: "User DP", defaultFolder: "public/users_dp" },
  { value: "notes", label: "Notes", defaultFolder: "private/notes" },
  { value: "ad", label: "Ads", defaultFolder: "public/ads" },
  { value: "contact_form", label: "Contact Form", defaultFolder: "private/contact_form" },
];

const s3LabelToCategory: Partial<Record<S3Filter, S3Category>> = {
  "Contact Form": "contact_form",
  Thumbnail: "thumbnail",
  "User DP": "user_dp",
  Notes: "notes",
  Ads: "ad",
};

const s3CategoryToDefaultFolder = Object.fromEntries(s3CategoryOptions.map((option) => [option.value, option.defaultFolder])) as Record<S3Category, string>;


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
    mimeType: item.mime_type,
    extension: item.extension,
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
  if (!Number.isFinite(diffSeconds) || diffSeconds < 5) return "now";
  if (diffSeconds < 60) return `${diffSeconds}s ago`;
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


function isPrivateS3Key(key: string) {
  return key.startsWith("private/");
}

function getPublicS3ObjectUrl(key: string) {
  const bucket = process.env.NEXT_PUBLIC_S3_BUCKET_NAME || "solvedpyqs";
  const region = process.env.NEXT_PUBLIC_AWS_REGION || "ap-south-1";
  return `https://${bucket}.s3.${region}.amazonaws.com/${key.split("/").map(encodeURIComponent).join("/")}`;
}

function isPreviewableMime(mimeType = "", key = "") {
  const ext = extensionFromName(key);
  return mimeType.startsWith("image/") || mimeType.startsWith("video/") || mimeType === "application/pdf" || ["png", "jpg", "jpeg", "gif", "webp", "pdf", "mp4", "webm"].includes(ext);
}

function bytesToSizedInput(bytes: number): { size: string; unit: SizeUnit } {
  if (bytes >= 1024 ** 3) return { size: (bytes / 1024 ** 3).toFixed(2).replace(/\.00$/, ""), unit: "GB" };
  return { size: bytes ? (bytes / 1024 ** 2).toFixed(2).replace(/\.00$/, "") : "0", unit: "MB" };
}

function extensionFromName(name: string) {
  const clean = name.split("?")[0]?.split("#")[0] || name;
  const ext = clean.includes(".") ? clean.split(".").pop() : "";
  return ext ? ext.toLowerCase().replace(/[^a-z0-9]/g, "") : "";
}

function safePathSegment(value: string) {
  return value.trim().replace(/\\/g, "/").replace(/(^\/+|\/+$)/g, "").replace(/\.\./g, "");
}

function safeFileName(value: string) {
  return value.trim().replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "file";
}

function mapStorageToAdImage(item: StorageApiData): AdImage {
  return { id: item.id || item._id || "", name: item.name || item.key || "Untitled image", key: item.key || "", mimeType: item.mime_type, url: item.key ? getPublicS3ObjectUrl(item.key) : undefined };
}

function mapAdToRow(item: AdApiData): AdRow {
  const image = item.image && typeof item.image === "object" ? mapStorageToAdImage(item.image) : null;
  return {
    id: item.id || item._id || "",
    name: item.name || "Untitled ad",
    link: item.link || "",
    image,
    status: item.status && item.status in apiAdStatusToStatus ? apiAdStatusToStatus[item.status] : "Draft",
    createdAt: item.createdAt || item.updatedAt || new Date().toISOString(),
    updatedAt: item.updatedAt,
  };
}

const defaultAdForm: AdForm = { name: "", link: "", imageId: "", status: "Draft" };

function CardValueSkeleton({ wide = false }: { wide?: boolean }) {
  return <span className={`inline-flex h-9 ${wide ? "w-28" : "w-16"} animate-pulse rounded-xl bg-gradient-to-r from-slate-100 via-slate-200 to-slate-100`} aria-label="Loading value" />;
}

export default function UploadsAdminPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab") as MainTab | null;
  const activeTab = tabParam && validTabs.has(tabParam) ? tabParam : "youtube";

  const [youtubeRows, setYoutubeRows] = useState<StorageRow[]>([]);
  const [s3Rows, setS3Rows] = useState<StorageRow[]>([]);
  const [adRows, setAdRows] = useState<AdRow[]>([]);
  const [adImages, setAdImages] = useState<AdImage[]>([]);
  const [youtubeLoaded, setYoutubeLoaded] = useState(false);
  const [s3Loaded, setS3Loaded] = useState(false);
  const [adsLoaded, setAdsLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [youtubeCardFilter, setYoutubeCardFilter] = useState<YoutubeFilter>("Total");
  const [youtubePillFilter, setYoutubePillFilter] = useState<YoutubePillFilter>("All");
  const [s3CardFilter, setS3CardFilter] = useState<S3Filter>("Total");
  const [s3PillFilter, setS3PillFilter] = useState<S3Filter>("Total");
  const [adCardFilter, setAdCardFilter] = useState<AdFilter>("Total");
  const [adPillFilter, setAdPillFilter] = useState<AdPillFilter>("All");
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
  const [editOpen, setEditOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [adCreateOpen, setAdCreateOpen] = useState(false);
  const [adEditOpen, setAdEditOpen] = useState(false);
  const [youtubeForm, setYoutubeForm] = useState<YoutubeForm>(defaultYoutubeForm);
  const [adForm, setAdForm] = useState<AdForm>(defaultAdForm);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof YoutubeForm | keyof EditForm | keyof AdForm, string>>>({});
  const [uploadDrafts, setUploadDrafts] = useState<S3UploadDraft[]>([]);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [detailsRow, setDetailsRow] = useState<StorageRow | null>(null);
  const [adDetailsRow, setAdDetailsRow] = useState<AdRow | null>(null);
  const [privatePreview, setPrivatePreview] = useState<{ row: StorageRow; url: string; expiresAt: number } | null>(null);
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(Date.now());

  const activeRows = useMemo(() => (activeTab === "youtube" ? youtubeRows : activeTab === "s3" ? s3Rows : []), [activeTab, s3Rows, youtubeRows]);
  const activeDataLoading = loading || refreshing || (activeTab === "youtube" ? !youtubeLoaded : activeTab === "s3" ? !s3Loaded : !adsLoaded);

  const pushToast = useCallback((message: string, tone: OperationTone = "success") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), 2800);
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


  const copyToClipboard = useCallback(async (value: string, label = "Value") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedValue(value);
      pushToast(`${label} copied to clipboard.`);
      window.setTimeout(() => setCopiedValue((current) => (current === value ? null : current)), 1600);
    } catch {
      pushToast("Could not copy to clipboard.", "danger");
    }
  }, [pushToast]);

  const getS3OpenUrl = useCallback(async (row: StorageRow) => {
    if (!isPrivateS3Key(row.source)) return getPublicS3ObjectUrl(row.source);
    const response = await axios.get<{ url: string }>("/api/v1/s3/get-file", { params: { key: row.source } });
    return response.data.url;
  }, []);

  const openStorageObject = useCallback(async (row: StorageRow) => {
    try {
      const url = row.provider === "youtube" ? getYoutubeEmbedUrl(row) : await getS3OpenUrl(row);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (error) {
      pushToast(extractApiError(error).message || "Could not open file.", "danger");
    }
  }, [getS3OpenUrl, pushToast]);

  const openPrivatePreview = useCallback(async (row: StorageRow) => {
    setProcessing({ label: "Creating secure 60-second preview link...", tone: "success" });
    try {
      const response = await axios.get<{ url: string; expiresAt?: string }>("/api/v1/s3/get-file", { params: { key: row.source } });
      setPrivatePreview({ row, url: response.data.url, expiresAt: response.data.expiresAt ? new Date(response.data.expiresAt).getTime() : Date.now() + 60_000 });
      finishProcessing("Secure preview ready", "success");
    } catch (error) {
      pushToast(extractApiError(error).message || "Could not create preview link.", "danger");
      setProcessing(null);
    }
  }, [finishProcessing, pushToast]);

  const loadStorage = useCallback(
    async (tab: Exclude<MainTab, "ads"> = activeTab === "ads" ? "s3" : activeTab, { showLoader = true, successMessage }: { showLoader?: boolean; successMessage?: string } = {}) => {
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

  const loadAdImages = useCallback(async () => {
    const response = await axios.get<StorageListResponse>("/api/v1/admin/storage", { params: { limit: 100, page: 1, provider: "s3" } });
    setAdImages(response.data.data.map(mapStorageToAdImage).filter((image) => image.key && (!image.mimeType || image.mimeType.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp"].includes(extensionFromName(image.key)))));
  }, []);

  const loadAds = useCallback(async ({ showLoader = true, successMessage }: { showLoader?: boolean; successMessage?: string } = {}) => {
    if (showLoader) setLoading(true);
    try {
      const response = await axios.get<{ success: boolean; data: AdApiData[] }>("/api/v1/admin/ads", { params: { limit: 100, page: 1 } });
      setAdRows(response.data.data.map(mapAdToRow));
      setAdsLoaded(true);
      void loadAdImages();
      if (successMessage) pushToast(successMessage);
    } catch (error) {
      pushToast(extractApiError(error).message, "danger");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [loadAdImages, pushToast]);

  useEffect(() => {
    const shouldLoad = activeTab === "youtube" ? !youtubeLoaded : activeTab === "s3" ? !s3Loaded : !adsLoaded;
    if (!shouldLoad) return;
    if (activeTab === "ads") void loadAds();
    else void loadStorage(activeTab);
  }, [activeTab, adsLoaded, loadAds, loadStorage, s3Loaded, youtubeLoaded]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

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
      void loadStorage("youtube", { showLoader: false, successMessage: "Youtube storage refreshed successfully." });
    } else if (activeTab === "s3") {
      setS3CardFilter("Total");
      setS3PillFilter("Total");
      void loadStorage("s3", { showLoader: false, successMessage: "AWS S3 storage refreshed successfully." });
    } else {
      setAdCardFilter("Total");
      setAdPillFilter("All");
      void loadAds({ showLoader: false, successMessage: "Ads refreshed successfully." });
    }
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

  const filteredAdRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return adRows.filter((row) => {
      const imageKey = row.image?.key || "";
      const matchesSearch = q.length === 0 || [row.name, row.link, imageKey, row.status, formatRelativeTime(row.createdAt)].some((v) => v.toLowerCase().includes(q));
      const matchesCard = adCardFilter === "Total" || row.status === adCardFilter;
      const matchesPill = adPillFilter === "All" || row.status === adPillFilter;
      return matchesSearch && matchesCard && matchesPill;
    });
  }, [adCardFilter, adPillFilter, adRows, searchTerm]);

  const visibleRowsCount = activeTab === "ads" ? filteredAdRows.length : filteredRows.length;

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
    const a = {
      Total: adRows.length,
      Public: adRows.filter((r) => r.status === "Public").length,
      Draft: adRows.filter((r) => r.status === "Draft").length,
      Trash: adRows.filter((r) => r.status === "Trash").length,
      Expired: adRows.filter((r) => r.status === "Expired").length,
    } satisfies Record<AdFilter, number>;
    return { y, s, a };
  }, [adRows, s3Rows, youtubeRows]);

  const rowPageOptions = useMemo(() => {
    const total = visibleRowsCount;
    return [20, 40, 60, 80, 100].filter((option) => option === 20 || (option <= total && option <= 100));
  }, [visibleRowsCount]);
  const effectivePerPage = Math.min(perPage, Math.max(20, rowPageOptions.at(-1) ?? 20));
  const totalPages = Math.max(1, Math.ceil(visibleRowsCount / effectivePerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = filteredRows.slice((safePage - 1) * effectivePerPage, safePage * effectivePerPage);
  const paginatedAdRows = filteredAdRows.slice((safePage - 1) * effectivePerPage, safePage * effectivePerPage);
  const selectablePageRows = activeTab === "ads" ? paginatedAdRows : paginatedRows;
  const selectedVisibleCount = selectablePageRows.filter((row) => selectedIds.has(row.id)).length;
  const uploadOverallProgress = uploadDrafts.length ? Math.round(uploadDrafts.reduce((total, draft) => total + draft.progress, 0) / uploadDrafts.length) : 0;
  const activeTotalBytes = activeRows.reduce((total, row) => total + row.sizeBytes, 0);
  const filteredTotalBytes = filteredRows.reduce((total, row) => total + row.sizeBytes, 0);
  const pageButtons = Array.from({ length: totalPages }, (_, idx) => idx + 1).filter((num) => num === 1 || num === totalPages || Math.abs(num - safePage) <= 1);

  useEffect(() => {
    if (!rowPageOptions.includes(perPage)) setPerPage(rowPageOptions.at(-1) ?? 20);
  }, [perPage, rowPageOptions]);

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

  const selectedAdImage = adImages.find((image) => image.id === adForm.imageId) || null;

  const validateAdForm = () => {
    const errors: Partial<Record<keyof AdForm, string>> = {};
    if (adForm.name.trim().length < 2) errors.name = "Name must be at least 2 characters.";
    try {
      const url = new URL(adForm.link.trim());
      if (!["http:", "https:"].includes(url.protocol)) errors.link = "Only http and https links are allowed.";
    } catch {
      errors.link = "Enter a valid public link.";
    }
    if (!adForm.imageId) errors.imageId = "Select an uploaded ad image.";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const openAdCreateModal = () => {
    setAdForm(defaultAdForm);
    setFormErrors({});
    setAdCreateOpen(true);
    void loadAdImages();
  };

  const openAdEditModal = (row: AdRow) => {
    setAdForm({ id: row.id, name: row.name, link: row.link, imageId: row.image?.id || "", status: row.status });
    setFormErrors({});
    setAdEditOpen(true);
    setMenuOpenId(null);
    void loadAdImages();
  };

  const saveAd = async () => {
    if (!validateAdForm()) return;
    const payload = { name: adForm.name.trim(), link: adForm.link.trim(), image: adForm.imageId, status: adStatusToApiStatus[adForm.status] };
    const isEdit = Boolean(adForm.id);
    setProcessing({ label: isEdit ? "Updating ad..." : "Creating ad...", tone: "success" });
    try {
      const response = isEdit
        ? await axios.patch<StorageMutationResponse & { data?: AdApiData }>(`/api/v1/admin/ads/${adForm.id}`, payload)
        : await axios.post<StorageMutationResponse & { data?: AdApiData }>("/api/v1/admin/ads", payload);
      await loadAds({ showLoader: false });
      setAdCreateOpen(false);
      setAdEditOpen(false);
      setAdForm(defaultAdForm);
      setFormErrors({});
      pushToast(response.data.message || (isEdit ? "Ad updated successfully." : "Ad created successfully."));
      finishProcessing(isEdit ? "Ad updated" : "Ad created", "success");
    } catch (error) {
      pushToast(extractApiError(error).message, "danger");
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const updateAdStatus = async (rowId: string, status: AdStatus) => {
    setProcessing({ label: `Changing ad to ${status.toLowerCase()}...`, tone: status === "Trash" ? "warning" : "success" });
    try {
      const response = await axios.patch<StorageMutationResponse & { data?: AdApiData }>(`/api/v1/admin/ads/${rowId}`, { status: adStatusToApiStatus[status] });
      const updated = response.data.data ? mapAdToRow(response.data.data) : null;
      setAdRows((prev) => prev.map((item) => (item.id === rowId ? updated || { ...item, status } : item)));
      pushToast(response.data.message || `Ad changed to ${status.toLowerCase()} successfully.`, status === "Trash" ? "warning" : "success");
      finishProcessing("Ad status updated", status === "Trash" ? "warning" : "success");
    } catch (error) {
      pushToast(extractApiError(error).message, "danger");
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const deleteAd = async (rowId: string) => {
    setProcessing({ label: "Deleting ad...", tone: "danger" });
    try {
      const response = await axios.delete<{ success: boolean; message: string }>(`/api/v1/admin/ads/${rowId}`);
      setAdRows((prev) => prev.filter((item) => item.id !== rowId));
      setSelectedIds((prev) => { const next = new Set(prev); next.delete(rowId); return next; });
      pushToast(response.data.message || "Ad deleted successfully.", "danger");
      finishProcessing("Ad deleted", "danger");
    } catch (error) {
      pushToast(extractApiError(error).message, "danger");
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const runAdBulkAction = async (action: AdBulkAction) => {
    const ids = [...selectedIds];
    if (!ids.length) return;
    const isDelete = action === "delete";
    const status = action === "expire" ? "expired" : action === "active" ? "public" : action;
    const tone: OperationTone = isDelete ? "danger" : action === "trash" ? "warning" : "success";
    setProcessing({ label: isDelete ? "Deleting selected ads..." : `Updating selected ads to ${action}...`, tone });
    try {
      const response = await axios.post<{ success: boolean; message: string; status?: ApiAdStatus }>("/api/v1/admin/ads/bulk", { ids, action: isDelete ? "delete" : "status", status: isDelete ? undefined : status });
      if (isDelete) setAdRows((prev) => prev.filter((item) => !ids.includes(item.id)));
      else {
        const nextStatus = apiAdStatusToStatus[status as ApiAdStatus];
        setAdRows((prev) => prev.map((item) => (ids.includes(item.id) ? { ...item, status: nextStatus } : item)));
      }
      setSelectedIds(new Set());
      pushToast(response.data.message || "Bulk ad action completed successfully.", tone);
      finishProcessing("Done", tone);
    } catch (error) {
      pushToast(extractApiError(error).message, "danger");
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const openAdBulkConfirm = (action: AdBulkAction) => {
    const count = selectedIds.size;
    if (!count) return;
    const isDelete = action === "delete";
    const label = isDelete ? "Delete" : action === "trash" ? "Move to Trash" : action === "expire" ? "Expire" : action === "active" ? "Set Active" : `Set ${action[0].toUpperCase()}${action.slice(1)}`;
    setConfirmInput("");
    setConfirmAction({
      title: `${label} ${count} Ad${count === 1 ? "" : "s"}`,
      message: isDelete ? "This permanently deletes the selected ads. This action cannot be undone." : `Selected ads will be changed to ${action === "active" ? "public" : action}.`,
      confirmText: label,
      requiredValue: isDelete ? "delete" : action === "trash" ? "trash" : "confirm",
      helperText: `Type ${isDelete ? "delete" : action === "trash" ? "trash" : "confirm"} to continue`,
      tone: isDelete ? "danger" : action === "trash" ? "warning" : "success",
      onConfirm: () => { void runAdBulkAction(action); },
    });
  };

  const toggleRowSelection = (rowId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(rowId)) next.delete(rowId);
      else next.add(rowId);
      return next;
    });
  };

  const openEditModal = (row: StorageRow) => {
    const sized = bytesToSizedInput(row.sizeBytes);
    setEditForm({
      id: row.id,
      provider: row.provider,
      name: row.name,
      source: row.source,
      extractedId: row.provider === "youtube" ? row.youtubeId || extractYoutubeId(row.source) : "",
      size: sized.size,
      sizeUnit: sized.unit,
      type: row.provider === "youtube" ? (row.type as YoutubeType) : (row.type as S3Filter),
      status: row.visibility,
      mimeType: "",
      extension: row.provider === "youtube" ? "" : extensionFromName(row.source),
    });
    setFormErrors({});
    setEditOpen(true);
    setMenuOpenId(null);
  };

  const validateEditForm = () => {
    if (!editForm) return false;
    const errors: Partial<Record<keyof EditForm, string>> = {};
    const size = Number(editForm.size);
    if (editForm.name.trim().length < 2) errors.name = "Name must be at least 2 characters.";
    if (!Number.isFinite(size) || size < 0) errors.size = "Enter a valid file size.";
    if (editForm.provider === "youtube") {
      if (!editForm.source.trim()) errors.source = "Paste a YouTube video link.";
      if (!extractYoutubeId(editForm.source)) errors.extractedId = "Use a valid YouTube video ID or URL.";
    } else if (!editForm.source.trim()) {
      errors.source = "S3 key is required.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const saveEditedStorage = async () => {
    if (!editForm || !validateEditForm()) return;
    const sizeBytes = Math.round(Number(editForm.size) * (editForm.sizeUnit === "GB" ? 1024 ** 3 : 1024 ** 2));
    const isYoutube = editForm.provider === "youtube";
    setProcessing({ label: "Saving storage item...", tone: "success" });
    try {
      const payload = isYoutube
        ? {
            name: editForm.name.trim(),
            yt_vdo_source: editForm.source.trim(),
            size: sizeBytes,
            provider: "youtube",
            category: "youtube_video",
            ytVdoType: youtubeTypeToApi[editForm.type as YoutubeType],
            status: statusToApiStatus[editForm.status],
          }
        : {
            name: editForm.name.trim(),
            key: safePathSegment(editForm.source),
            size: sizeBytes,
            mime_type: editForm.mimeType.trim() || undefined,
            extension: editForm.extension.trim() || extensionFromName(editForm.source),
            provider: "s3",
            category: s3LabelToCategory[editForm.type as S3Filter] || "thumbnail",
            status: statusToApiStatus[editForm.status],
          };
      const response = await axios.patch<StorageMutationResponse>(`/api/v1/admin/storage/${editForm.id}`, payload);
      const updated = response.data.data ? mapStorageToRow(response.data.data) : null;
      updateLocalRows((prev) => prev.map((item) => (item.id === editForm.id ? updated || { ...item, name: editForm.name, source: editForm.source, sizeBytes, visibility: editForm.status, type: editForm.type } : item)));
      setEditOpen(false);
      setEditForm(null);
      pushToast(response.data.message || "Storage item updated successfully.");
      finishProcessing("Storage item updated", "success");
    } catch (error) {
      const apiError = extractApiError(error);
      pushToast(apiError.message, "danger");
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
  };

  const addUploadFiles = (files: FileList | File[]) => {
    const normalized = Array.from(files).filter((file) => file.size > 0);
    if (!normalized.length) return;
    setUploadDrafts((prev) => [
      ...prev,
      ...normalized.map((file) => {
        const category = s3LabelToCategory[s3CardFilter] || "thumbnail";
        return {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          file,
          originalName: file.name,
          name: file.name.replace(/\.[^.]+$/, ""),
          folder: s3CategoryToDefaultFolder[category],
          category,
          status: "Draft" as const,
          progress: 0,
        };
      }),
    ]);
  };

  const updateUploadDraft = (id: string, patch: Partial<S3UploadDraft>) => {
    setUploadDrafts((prev) => prev.map((draft) => (draft.id === id ? { ...draft, ...patch } : draft)));
  };

  const uploadS3Drafts = async () => {
    if (!uploadDrafts.length) {
      pushToast("Select at least one file to upload.", "warning");
      return;
    }
    setProcessing({ label: `Uploading ${uploadDrafts.length} file${uploadDrafts.length === 1 ? "" : "s"} to S3...`, tone: "success" });
    try {
      for (const draft of uploadDrafts) {
        updateUploadDraft(draft.id, { progress: 10, error: undefined });
        const folder = safePathSegment(draft.folder || s3CategoryToDefaultFolder[draft.category]);
        const fileName = safeFileName(draft.name || draft.originalName);
        const ext = extensionFromName(draft.originalName);
        const finalName = fileName.toLowerCase().endsWith(`.${ext}`) || !ext ? fileName : `${fileName}.${ext}`;
        const signed = await axios.post<{ signedUrl: string; fileKey: string }>("/api/v1/s3/upload-file", { fileName: finalName, contentType: draft.file.type || "application/octet-stream", folder });
        updateUploadDraft(draft.id, { progress: 35 });
        await axios.put(signed.data.signedUrl, draft.file, {
          headers: { "Content-Type": draft.file.type || "application/octet-stream" },
          onUploadProgress: (event) => {
            const loaded = event.total ? Math.round((event.loaded / event.total) * 55) : 30;
            updateUploadDraft(draft.id, { progress: Math.min(90, 35 + loaded) });
          },
        });
        updateUploadDraft(draft.id, { progress: 92, uploadedKey: signed.data.fileKey });
        await axios.post<StorageMutationResponse>("/api/v1/admin/storage", {
          name: draft.name.trim() || draft.originalName,
          key: signed.data.fileKey,
          size: draft.file.size,
          mime_type: draft.file.type || "application/octet-stream",
          extension: ext,
          provider: "s3",
          category: draft.category,
          status: statusToApiStatus[draft.status],
        });
        updateUploadDraft(draft.id, { progress: 100 });
      }
      setUploadOpen(false);
      setUploadDrafts([]);
      await loadStorage("s3", { showLoader: false });
      pushToast("S3 file upload completed successfully.");
      finishProcessing("S3 upload complete", "success");
    } catch (error) {
      const apiError = extractApiError(error);
      pushToast(apiError.message, "danger");
    } finally {
      setProcessing((prev) => (prev?.done ? prev : null));
    }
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
      selectablePageRows.forEach((row) => {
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
          {(activeTab === "youtube" ? youtubeCards : activeTab === "s3" ? s3Cards : adCards).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === "youtube" ? youtubeCardFilter === item.label : activeTab === "s3" ? s3CardFilter === item.label : adCardFilter === item.label;
            const value = activeTab === "youtube" ? counts.y[item.label as YoutubeFilter] : activeTab === "s3" ? counts.s[item.label as S3Filter] : counts.a[item.label as AdFilter];
            return (
              <article
                key={item.label}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentPage(1);
                  if (activeTab === "youtube") {
                    setYoutubeCardFilter(item.label as YoutubeFilter);
                    setYoutubePillFilter(item.label === "Total" ? "All" : (item.label as YoutubePillFilter));
                  } else if (activeTab === "s3") {
                    setS3CardFilter(item.label as S3Filter);
                    setS3PillFilter(item.label as S3Filter);
                  } else {
                    setAdCardFilter(item.label as AdFilter);
                    setAdPillFilter(item.label === "Total" ? "All" : (item.label as AdPillFilter));
                  }
                }}
                className="group min-w-[200px] cursor-pointer rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className={`text-sm font-medium ${item.colorClass}`}>{item.label}</h3>
                  <Icon className={`text-lg ${item.colorClass}`} />
                </div>
                <p className={`flex min-h-9 items-center text-2xl font-bold ${isActive ? "text-gray-900" : item.colorClass}`}>{activeDataLoading ? <CardValueSkeleton /> : value}</p>
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={(e) => { e.stopPropagation(); handleRefresh(); }} disabled={refreshing} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-blue-500 text-blue-500 transition-colors hover:bg-blue-500 hover:text-white disabled:cursor-wait disabled:opacity-70" title="Refresh">
            <FaSync className={refreshing ? "animate-spin" : ""} />
          </button>
          {(activeTab === "youtube" ? youtubePills : activeTab === "s3" ? s3Cards.map((s) => s.label) : adPills).map((pill) => {
            const active = activeTab === "youtube" ? youtubePillFilter === pill : activeTab === "s3" ? s3PillFilter === pill : adPillFilter === pill;
            const def = (activeTab === "youtube" ? youtubeCards : activeTab === "s3" ? s3Cards : adCards).find((d) => d.label === (pill === "All" ? "Total" : pill))!;
            return (
              <button
                key={pill}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentPage(1);
                  if (activeTab === "youtube") {
                    setYoutubePillFilter(pill as YoutubePillFilter);
                    setYoutubeCardFilter(pill === "All" ? "Total" : (pill as YoutubeFilter));
                  } else if (activeTab === "s3") {
                    setS3PillFilter(pill as S3Filter);
                    setS3CardFilter(pill as S3Filter);
                  } else {
                    setAdPillFilter(pill as AdPillFilter);
                    setAdCardFilter(pill === "All" ? "Total" : (pill as AdFilter));
                  }
                }}
                className={`h-8 cursor-pointer rounded border px-4 text-sm font-semibold transition-colors ${active ? `${def.borderClass} ${def.activeBgClass} text-white` : `${def.borderClass} ${def.colorClass} ${def.hoverClass} hover:text-white`}`}
              >
                {pill}
              </button>
            );
          })}
        </div>

        {(activeTab === "youtube" || activeTab === "s3" || activeTab === "ads") && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">Bulk actions</p>
                <p className="text-xs text-slate-500">{selectedIds.size} {activeTab === "youtube" ? "YouTube" : activeTab === "s3" ? "S3" : "Ad"} item{selectedIds.size === 1 ? "" : "s"} selected.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(activeTab === "ads" ? (["public", "draft", "trash", "expire", "active", "delete"] as AdBulkAction[]) : (["public", "private", "draft", "trash", "delete"] as BulkAction[])).map((action) => (
                  <button
                    key={action}
                    type="button"
                    disabled={!selectedIds.size || Boolean(processing)}
                    onClick={() => activeTab === "ads" ? openAdBulkConfirm(action as AdBulkAction) : openBulkConfirm(action as BulkAction)}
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
                else if (activeTab === "s3") setUploadOpen(true);
                else openAdCreateModal();
              }}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded border border-gray-800 px-4 text-sm text-gray-900 transition-colors hover:bg-gray-900 hover:text-white"
            >
              <FaPlus /> {activeTab === "youtube" ? "Create" : activeTab === "s3" ? "Upload" : "Create"}
            </button>
            <span className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 shadow-sm">
              {activeTab === "youtube" ? "Total YouTube size" : activeTab === "s3" ? "Total S3 size" : "Total ads"}: {activeDataLoading ? <CardValueSkeleton wide /> : <span className="text-slate-950">{activeTab === "ads" ? adRows.length : formatBytes(activeTotalBytes)}</span>}
              {!activeDataLoading && activeTab !== "ads" && filteredTotalBytes !== activeTotalBytes && <span className="text-slate-400">({formatBytes(filteredTotalBytes)} selected filter)</span>}
            </span>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <div className="flex w-full items-center sm:w-auto">
              <input value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setCurrentPage(1); }} placeholder="Search..." className="h-9 w-full rounded-l border border-gray-300 px-3 text-sm outline-none focus:border-orange-400 sm:w-80" />
              <button className="flex h-9 w-10 cursor-pointer items-center justify-center rounded-r border border-l-0 border-gray-300 text-gray-700 hover:bg-gray-100"><FaSearch /></button>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              Show
              <select value={effectivePerPage} onChange={(event) => { setPerPage(Number(event.target.value)); setCurrentPage(1); }} className="h-9 rounded border border-gray-300 bg-white px-2 text-sm font-semibold text-slate-700 outline-none focus:border-orange-400">
                {rowPageOptions.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
              rows
            </label>
          </div>
        </div>

        {activeTab === "ads" ? (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[1040px] border-collapse text-xs">
              <thead>
                <tr className="bg-orange-100 text-left text-slate-800">
                  <th className="border border-slate-300 px-4 py-3 text-center"><input type="checkbox" checked={paginatedAdRows.length > 0 && selectedVisibleCount === paginatedAdRows.length} onChange={(event) => toggleVisibleRows(event.target.checked)} aria-label="Select visible ads" /></th>
                  <th className="border border-slate-300 px-4 py-3 text-center">Serial No</th>
                  <th className="border border-slate-300 px-4 py-3">Name</th>
                  <th className="border border-slate-300 px-4 py-3">Link</th>
                  <th className="border border-slate-300 px-4 py-3">Image Key</th>
                  <th className="border border-slate-300 px-4 py-3">Date</th>
                  <th className="border border-slate-300 px-4 py-3">Status</th>
                  <th className="border border-slate-300 px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeDataLoading ? (
                  Array.from({ length: 5 }, (_, rowIndex) => (
                    <tr key={`ad-loading-${rowIndex}`}>{Array.from({ length: 8 }, (_, cellIndex) => <td key={cellIndex} className="border border-slate-200 px-4 py-3"><div className="h-5 animate-pulse rounded bg-slate-100" /></td>)}</tr>
                  ))
                ) : paginatedAdRows.length ? (
                  paginatedAdRows.map((row, idx) => (
                    <tr key={row.id} onClick={() => toggleRowSelection(row.id)} className={`cursor-pointer transition-colors hover:bg-slate-50 ${selectedIds.has(row.id) ? "bg-orange-50/70" : ""}`}>
                      <td className="border border-slate-300 px-4 py-3 text-center"><input type="checkbox" checked={selectedIds.has(row.id)} onClick={(event) => event.stopPropagation()} onChange={(event) => { setSelectedIds((prev) => { const next = new Set(prev); if (event.target.checked) next.add(row.id); else next.delete(row.id); return next; }); }} aria-label={`Select ${row.name}`} /></td>
                      <td className="border border-slate-300 px-4 py-3 text-center">{String((safePage - 1) * effectivePerPage + idx + 1).padStart(2, "0")}</td>
                      <td className="border border-slate-300 px-4 py-3 font-medium text-gray-800">{row.name}</td>
                      <td className="border border-slate-300 px-4 py-3"><a href={row.link} onClick={(event) => event.stopPropagation()} target="_blank" rel="noreferrer" className="break-all text-blue-600 hover:underline">{row.link}</a></td>
                      <td className="border border-slate-300 px-4 py-3">{row.image?.key ? <button type="button" onClick={(event) => { event.stopPropagation(); window.open(getPublicS3ObjectUrl(row.image!.key), "_blank", "noopener,noreferrer"); }} className="break-all text-left text-blue-600 hover:underline">{row.image.key}</button> : <span className="text-slate-400">No image</span>}</td>
                      <td className="border border-slate-300 px-4 py-3 text-gray-600">{formatRelativeTime(row.createdAt)}</td>
                      <td className={`border border-slate-300 px-4 py-3 font-semibold ${adStatusColors[row.status]}`}>{row.status}</td>
                      <td className="relative border border-slate-300 px-4 py-3 text-center">
                        <button onClick={(e) => { e.stopPropagation(); setMenuOpenId((prev) => (prev === row.id ? null : row.id)); }} className="inline-flex cursor-pointer items-center justify-center p-1 text-gray-700 transition-colors hover:text-orange-600" title="More actions"><FaEllipsisH /></button>
                        {menuOpenId === row.id && (
                          <div className={`absolute right-5 z-20 min-w-[150px] rounded border border-gray-200 bg-white p-1 shadow-lg ${idx >= paginatedAdRows.length - 2 ? "bottom-10" : "top-10"}`}>
                            <button onClick={(event) => { event.stopPropagation(); setAdDetailsRow(row); setMenuOpenId(null); }} className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs hover:bg-gray-100"><FaEye className="text-emerald-600" />Open</button>
                            <button onClick={(event) => { event.stopPropagation(); openAdEditModal(row); }} className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs hover:bg-gray-100"><FaRegEdit className="text-blue-600" />Edit</button>
                            {row.status === "Trash" ? (
                              <button onClick={(event) => { event.stopPropagation(); setConfirmAction({ title: "Delete Ad", message: "This ad will be permanently deleted. This action cannot be undone.", confirmText: "Delete", requiredValue: "delete", helperText: "Type delete to continue", tone: "danger", onConfirm: () => { void deleteAd(row.id); } }); setMenuOpenId(null); }} className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs text-rose-600 hover:bg-rose-50"><FaRegTrashAlt />Delete</button>
                            ) : (
                              <button onClick={(event) => { event.stopPropagation(); setConfirmAction({ title: "Move Ad to Trash", message: "This ad will be moved to trash and can be deleted permanently later.", confirmText: "Move to Trash", tone: "warning", onConfirm: () => { void updateAdStatus(row.id, "Trash"); } }); setMenuOpenId(null); }} className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs text-orange-600 hover:bg-orange-50"><FaTrash />Trash</button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={8} className="border border-slate-200 px-4 py-16"><div className="mx-auto flex max-w-md flex-col items-center text-center"><span className="grid h-16 w-16 place-items-center rounded-full bg-orange-50 text-3xl text-orange-500"><FaImage /></span><h3 className="mt-5 text-lg font-bold text-slate-900">No ads found</h3><p className="mt-2 text-sm leading-6 text-slate-500">Try changing the search/filter options or create a new ad.</p></div></td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[1120px] border-collapse text-xs">
            <thead>
              <tr className="bg-orange-100 text-left text-slate-800">
                <th className="border border-slate-300 px-4 py-3 text-center">
                  <input type="checkbox" checked={paginatedRows.length > 0 && selectedVisibleCount === paginatedRows.length} onChange={(event) => toggleVisibleRows(event.target.checked)} aria-label="Select visible rows" />
                </th>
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
              {activeDataLoading ? (
                Array.from({ length: 5 }, (_, rowIndex) => (
                  <tr key={`loading-${rowIndex}`}>
                    {Array.from({ length: 9 }, (_, cellIndex) => (
                      <td key={cellIndex} className="border border-slate-200 px-4 py-3">
                        <div className="h-5 animate-pulse rounded bg-slate-100" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paginatedRows.length ? (
                paginatedRows.map((row, idx) => (
                  <tr key={row.id} onClick={() => toggleRowSelection(row.id)} className={`cursor-pointer transition-colors hover:bg-slate-50 ${selectedIds.has(row.id) ? "bg-orange-50/70" : ""}`}>
                    <td className="border border-slate-300 px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(row.id)}
                        onClick={(event) => event.stopPropagation()}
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
                    <td className="border border-slate-300 px-4 py-3 text-center">{String((safePage - 1) * effectivePerPage + idx + 1).padStart(2, "0")}</td>
                    <td className="border border-slate-300 px-4 py-3 font-medium text-gray-800">{row.name}</td>
                    <td className="border border-slate-300 px-4 py-3">
                      {row.provider === "youtube" ? (
                        <a href={getYoutubeEmbedUrl(row)} onClick={(event) => event.stopPropagation()} target="_blank" rel="noreferrer" className="cursor-pointer text-blue-600 hover:underline">{row.youtubeId || row.source}</a>
                      ) : (
                        <button type="button" onClick={(event) => { event.stopPropagation(); void openStorageObject(row); }} className="cursor-pointer text-left text-blue-600 hover:underline">{row.source}</button>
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
                          <button onClick={(event) => { event.stopPropagation(); setDetailsRow(row); setMenuOpenId(null); }} className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs hover:bg-gray-100"><FaEye className="text-emerald-600" />Open</button>
                          <button onClick={(event) => { event.stopPropagation(); openEditModal(row); }} className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs hover:bg-gray-100"><FaRegEdit className="text-blue-600" />Edit</button>
                          {row.visibility === "Trash" ? (
                            <button
                              onClick={(event) => {
                                event.stopPropagation();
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
                              onClick={(event) => {
                                event.stopPropagation();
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
                  <td colSpan={9} className="border border-slate-200 px-4 py-16">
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
        )}

        <div className="flex flex-col gap-3 pt-2 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-slate-600 sm:text-sm">Showing <b>{visibleRowsCount === 0 ? 0 : (safePage - 1) * effectivePerPage + 1}-{Math.min(safePage * effectivePerPage, visibleRowsCount)}</b> records out-of <b>{visibleRowsCount}</b>.</span>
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

      {(adCreateOpen || adEditOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="admin-confirm-card flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5">
            <div className="flex items-center justify-between bg-gradient-to-r from-orange-500 to-red-600 px-6 py-5 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/75">Ads</p>
                <h3 className="mt-2 text-xl font-bold">{adEditOpen ? "Edit Ad" : "Create Ad"}</h3>
              </div>
              <button type="button" onClick={() => { setAdCreateOpen(false); setAdEditOpen(false); }} className="cursor-pointer rounded-full bg-white/15 p-2 hover:bg-white/25"><FaTimes /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Name</label>
                  <input value={adForm.name} onChange={(event) => { setAdForm((prev) => ({ ...prev, name: event.target.value })); setFormErrors((prev) => ({ ...prev, name: undefined })); }} placeholder="Campaign or ad name" className={`mt-2 h-11 w-full rounded-2xl border px-4 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 ${formErrors.name ? "border-rose-500" : "border-slate-300"}`} />
                  {formErrors.name && <p className="mt-1 text-xs text-rose-600">{formErrors.name}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Status</label>
                  <select value={adForm.status} onChange={(event) => setAdForm((prev) => ({ ...prev, status: event.target.value as AdStatus }))} className="mt-2 h-11 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100">
                    {(["Public", "Draft", "Trash", "Expired"] as AdStatus[]).map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Link</label>
                  <input value={adForm.link} onChange={(event) => { setAdForm((prev) => ({ ...prev, link: event.target.value })); setFormErrors((prev) => ({ ...prev, link: undefined })); }} placeholder="https://example.com" className={`mt-2 h-11 w-full rounded-2xl border px-4 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 ${formErrors.link ? "border-rose-500" : "border-slate-300"}`} />
                  {formErrors.link && <p className="mt-1 text-xs text-rose-600">{formErrors.link}</p>}
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Select image</label>
                  <select value={adForm.imageId} onChange={(event) => { setAdForm((prev) => ({ ...prev, imageId: event.target.value })); setFormErrors((prev) => ({ ...prev, imageId: undefined })); }} className={`mt-2 h-11 w-full rounded-2xl border bg-white px-4 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 ${formErrors.imageId ? "border-rose-500" : "border-slate-300"}`}>
                    <option value="">Choose an uploaded image</option>
                    {adImages.map((image) => <option key={image.id} value={image.id}>{image.name} — {image.key}</option>)}
                  </select>
                  {formErrors.imageId && <p className="mt-1 text-xs text-rose-600">{formErrors.imageId}</p>}
                  {selectedAdImage ? (
                    <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                      <div className="flex items-center justify-between gap-3 border-b border-slate-200 p-3">
                        <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-800">{selectedAdImage.name}</p><p className="truncate text-xs text-slate-500">{selectedAdImage.key}</p></div>
                        <div className="flex gap-2"><button type="button" onClick={() => void loadAdImages()} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-100">Change</button><button type="button" onClick={() => setAdForm((prev) => ({ ...prev, imageId: "" }))} className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100">Remove</button></div>
                      </div>
                      <div className="grid place-items-center bg-white p-4"><object data={getPublicS3ObjectUrl(selectedAdImage.key)} type={selectedAdImage.mimeType || "image/*"} aria-label={selectedAdImage.name} className="max-h-72 rounded-xl object-contain shadow-sm" /></div>
                    </div>
                  ) : <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500"><FaImage className="mx-auto mb-3 text-3xl text-slate-300" />Select an uploaded image to preview it here.</div>}
                </div>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-2 border-t border-slate-200 p-5 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => { setAdCreateOpen(false); setAdEditOpen(false); }} className="cursor-pointer rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={() => void saveAd()} disabled={Boolean(processing)} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-600 disabled:cursor-wait disabled:opacity-70">{processing ? <FaSpinner className="animate-spin" /> : <FaCheck />} {adEditOpen ? "Save" : "Create"}</button>
            </div>
          </div>
        </div>
      )}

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

      {editOpen && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="admin-confirm-card flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5">
            <div className="flex items-center justify-between bg-gradient-to-r from-slate-900 to-slate-700 px-6 py-5 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/70">Edit storage</p>
                <h3 className="mt-2 text-xl font-bold">{editForm.name}</h3>
              </div>
              <button type="button" onClick={() => setEditOpen(false)} className="cursor-pointer rounded-full bg-white/15 p-2 hover:bg-white/25"><FaTimes /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Name</label>
                  <input value={editForm.name} onChange={(event) => setEditForm((prev) => prev ? { ...prev, name: event.target.value } : prev)} className={`mt-2 h-11 w-full rounded-2xl border px-4 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 ${formErrors.name ? "border-rose-500" : "border-slate-300"}`} />
                  {formErrors.name && <p className="mt-1 text-xs text-rose-600">{formErrors.name}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Status</label>
                  <select value={editForm.status} onChange={(event) => setEditForm((prev) => prev ? { ...prev, status: event.target.value as Status } : prev)} className="mt-2 h-11 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100">
                    {(["Public", "Private", "Draft", "Trash"] as Status[]).map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-500">{editForm.provider === "youtube" ? "YouTube source" : "S3 key"}</label>
                  <input value={editForm.source} onChange={(event) => setEditForm((prev) => prev ? { ...prev, source: event.target.value, extractedId: editForm.provider === "youtube" ? extractYoutubeId(event.target.value) : prev.extractedId } : prev)} className={`mt-2 h-11 w-full rounded-2xl border px-4 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 ${formErrors.source ? "border-rose-500" : "border-slate-300"}`} />
                  {formErrors.source && <p className="mt-1 text-xs text-rose-600">{formErrors.source}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Type</label>
                  <select value={editForm.type} onChange={(event) => setEditForm((prev) => prev ? { ...prev, type: event.target.value as EditForm["type"] } : prev)} className="mt-2 h-11 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100">
                    {(editForm.provider === "youtube" ? (["Blog", "Class", "PYQs"] as YoutubeType[]) : s3CategoryOptions.map((option) => option.label)).map((type) => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-500">Size</label>
                  <div className="mt-2 flex gap-2">
                    <input value={editForm.size} onChange={(event) => setEditForm((prev) => prev ? { ...prev, size: event.target.value } : prev)} type="number" min="0" step="0.01" className={`h-11 flex-1 rounded-2xl border px-4 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 ${formErrors.size ? "border-rose-500" : "border-slate-300"}`} />
                    <select value={editForm.sizeUnit} onChange={(event) => setEditForm((prev) => prev ? { ...prev, sizeUnit: event.target.value as SizeUnit } : prev)} className="h-11 rounded-2xl border border-slate-300 bg-white px-3 text-sm font-semibold outline-none"><option>MB</option><option>GB</option></select>
                  </div>
                  {formErrors.size && <p className="mt-1 text-xs text-rose-600">{formErrors.size}</p>}
                </div>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-2 border-t border-slate-200 p-5 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setEditOpen(false)} className="cursor-pointer rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={() => void saveEditedStorage()} disabled={Boolean(processing)} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:cursor-wait disabled:opacity-70">{processing ? <FaSpinner className="animate-spin" /> : <FaCheck />} Save changes</button>
            </div>
          </div>
        </div>
      )}

      {uploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-0 backdrop-blur-sm sm:p-3">
          <div className="admin-confirm-card flex h-full w-full flex-col overflow-hidden rounded-none bg-white shadow-2xl ring-1 ring-black/5 sm:h-[70vh] sm:w-[70vw]">
            <div className="flex flex-col gap-3 bg-gradient-to-r from-emerald-600 to-teal-700 px-6 py-5 text-white md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/75">Professional S3 uploader</p>
                <h3 className="mt-2 text-2xl font-bold">Upload one or multiple files</h3>
                <p className="mt-1 text-sm text-white/80">Tip: install react-dropzone for enhanced drag-and-drop UX: npm install react-dropzone</p>
              </div>
              <button type="button" onClick={() => setUploadOpen(false)} className="self-start rounded-full bg-white/15 p-2 hover:bg-white/25"><FaTimes /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <label
                onDragOver={(event) => { event.preventDefault(); setIsDraggingFiles(true); }}
                onDragLeave={() => setIsDraggingFiles(false)}
                onDrop={(event) => { event.preventDefault(); setIsDraggingFiles(false); addUploadFiles(event.dataTransfer.files); }}
                className={`flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-8 text-center transition ${isDraggingFiles ? "border-emerald-500 bg-emerald-50" : "border-slate-300 bg-slate-50 hover:border-emerald-400 hover:bg-emerald-50/60"}`}
              >
                <FaCloudUploadAlt className="text-5xl text-emerald-600" />
                <span className="mt-4 text-lg font-bold text-slate-900">Drag files here or click to browse</span>
                <span className="mt-2 text-sm text-slate-500">Each file can be renamed, routed to a folder, categorized, and published independently.</span>
                <input type="file" multiple className="hidden" onChange={(event) => { if (event.target.files) addUploadFiles(event.target.files); event.target.value = ""; }} />
              </label>
              <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full min-w-[980px] text-left text-xs">
                  <thead className="bg-slate-100 uppercase text-slate-500">
                    <tr><th className="border border-slate-200 px-3 py-3">#</th><th className="border border-slate-200 px-3 py-3">File</th><th className="border border-slate-200 px-3 py-3">Rename</th><th className="border border-slate-200 px-3 py-3">Store in</th><th className="border border-slate-200 px-3 py-3">Category</th><th className="border border-slate-200 px-3 py-3">Status</th><th className="border border-slate-200 px-3 py-3">Size</th><th className="border border-slate-200 px-3 py-3">Progress</th><th className="border border-slate-200 px-3 py-3"></th></tr>
                  </thead>
                  <tbody>
                    {uploadDrafts.length ? uploadDrafts.map((draft, draftIndex) => (
                      <tr key={draft.id} className="border-t border-slate-100">
                        <td className="border border-slate-200 px-3 py-3 text-center font-bold text-slate-500">{draftIndex + 1}</td>
                        <td className="border border-slate-200 px-3 py-3 font-semibold text-slate-800">{draft.originalName}<p className="text-[11px] font-normal text-slate-400">{draft.file.type || "application/octet-stream"}</p></td>
                        <td className="border border-slate-200 px-3 py-3"><input value={draft.name} onChange={(event) => updateUploadDraft(draft.id, { name: event.target.value })} className="h-9 w-44 rounded-xl border border-slate-300 px-3 outline-none focus:border-emerald-400" /></td>
                        <td className="border border-slate-200 px-3 py-3"><input value={draft.folder} onChange={(event) => updateUploadDraft(draft.id, { folder: event.target.value })} className="h-9 w-56 rounded-xl border border-slate-300 px-3 outline-none focus:border-emerald-400" /></td>
                        <td className="border border-slate-200 px-3 py-3"><select value={draft.category} onChange={(event) => { const category = event.target.value as S3Category; updateUploadDraft(draft.id, { category, folder: s3CategoryToDefaultFolder[category] }); }} className="h-9 rounded-xl border border-slate-300 bg-white px-3 outline-none">{s3CategoryOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></td>
                        <td className="border border-slate-200 px-3 py-3"><select value={draft.status} onChange={(event) => updateUploadDraft(draft.id, { status: event.target.value as Exclude<Status, "Trash"> })} className="h-9 rounded-xl border border-slate-300 bg-white px-3 outline-none">{(["Public", "Private", "Draft"] as const).map((status) => <option key={status}>{status}</option>)}</select></td>
                        <td className="border border-slate-200 px-3 py-3 text-slate-600">{formatBytes(draft.file.size)}</td>
                        <td className="border border-slate-200 px-3 py-3"><div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${draft.progress}%` }} /></div><span className="mt-1 block text-[11px] text-slate-500">{draft.progress}%</span></td>
                        <td className="border border-slate-200 px-3 py-3"><button onClick={() => setUploadDrafts((prev) => prev.filter((item) => item.id !== draft.id))} className="rounded-full p-2 text-rose-600 hover:bg-rose-50" title="Remove file"><FaRegTrashAlt /></button></td>
                      </tr>
                    )) : <tr><td colSpan={9} className="px-3 py-10 text-center text-sm font-semibold text-slate-500">No files selected yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="flex flex-col gap-3 border-t border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-600">Ready: {uploadDrafts.length} file{uploadDrafts.length === 1 ? "" : "s"} · {formatBytes(uploadDrafts.reduce((total, draft) => total + draft.file.size, 0))} · {uploadOverallProgress}% complete</p>
                <div className="mt-2 h-2 max-w-xl overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500" style={{ width: `${uploadOverallProgress}%` }} /></div>
              </div>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <button type="button" onClick={() => setUploadOpen(false)} className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
                <button type="button" onClick={() => void uploadS3Drafts()} disabled={!uploadDrafts.length || Boolean(processing)} className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"><FaCloudUploadAlt /> Upload files</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {detailsRow && (
        <div className="fixed inset-0 z-[55] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="admin-confirm-card max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-[2rem] bg-white shadow-2xl ring-1 ring-black/5">
            <div className="flex items-start justify-between bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 px-6 py-5 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">Object details</p>
                <h3 className="mt-2 text-2xl font-bold">{detailsRow.name}</h3>
              </div>
              <button type="button" onClick={() => setDetailsRow(null)} className="rounded-full bg-white/15 p-2 hover:bg-white/25"><FaTimes /></button>
            </div>
            <div className="grid max-h-[calc(90vh-92px)] gap-0 overflow-y-auto lg:grid-cols-[1fr_0.9fr]">
              <div className="min-h-80 bg-slate-100 p-4">
                {detailsRow.provider === "youtube" ? (
                  <iframe title={detailsRow.name} src={`https://www.youtube.com/embed/${detailsRow.youtubeId || extractYoutubeId(detailsRow.source)}`} className="h-80 w-full rounded-3xl bg-black" allowFullScreen />
                ) : isPrivateS3Key(detailsRow.source) ? (
                  <div className="grid h-full min-h-80 place-items-center rounded-3xl border border-dashed border-indigo-200 bg-indigo-50 p-8 text-center">
                    <div>
                      <FaLock className="mx-auto text-4xl text-indigo-600" />
                      <h4 className="mt-4 text-lg font-bold text-slate-900">Private S3 object</h4>
                      <p className="mt-2 text-sm text-slate-600">Generate a secure presigned URL to preview this file for 60 seconds.</p>
                      <button type="button" onClick={() => void openPrivatePreview(detailsRow)} className="mt-5 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700"><FaEye /> View</button>
                    </div>
                  </div>
                ) : isPreviewableMime(detailsRow.mimeType, detailsRow.source) && (detailsRow.mimeType?.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp"].includes(extensionFromName(detailsRow.source))) ? (
                  <object data={getPublicS3ObjectUrl(detailsRow.source)} type={detailsRow.mimeType || "image/*"} className="h-[28rem] w-full rounded-3xl bg-white" aria-label={detailsRow.name} />
                ) : isPreviewableMime(detailsRow.mimeType, detailsRow.source) && (detailsRow.mimeType === "application/pdf" || extensionFromName(detailsRow.source) === "pdf") ? (
                  <iframe title={detailsRow.name} src={getPublicS3ObjectUrl(detailsRow.source)} className="h-[28rem] w-full rounded-3xl bg-white" />
                ) : (
                  <div className="grid h-full min-h-80 place-items-center rounded-3xl bg-white text-center text-slate-500"><FaFileAlt className="mx-auto mb-3 text-5xl" />No inline preview for this file type.</div>
                )}
              </div>
              <div className="space-y-4 p-6">
                {[
                  ["Name", detailsRow.name],
                  ["Database object id", detailsRow.id],
                  ["Key", detailsRow.source],
                  ["Size", `${formatBytes(detailsRow.sizeBytes)} (${detailsRow.sizeBytes.toLocaleString()} bytes)`],
                  ["Uploaded", new Date(detailsRow.createdAt).toLocaleString()],
                  ["Type", detailsRow.mimeType || detailsRow.extension || detailsRow.type],
                  ["Visibility", detailsRow.visibility],
                  ["Object URL", detailsRow.provider === "youtube" ? getYoutubeEmbedUrl(detailsRow) : isPrivateS3Key(detailsRow.source) ? "Private object: generate a presigned URL to view" : getPublicS3ObjectUrl(detailsRow.source)],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <p className="min-w-0 flex-1 break-all text-sm font-semibold text-slate-800">{value}</p>
                      {value && !String(value).startsWith("Private object") && <button type="button" onClick={() => void copyToClipboard(String(value), label)} className="rounded-full p-2 text-slate-500 hover:bg-white hover:text-indigo-600"><FaCopy /></button>}
                    </div>
                    {copiedValue === value && <p className="mt-1 text-xs font-bold text-emerald-600">Copied ✓</p>}
                  </div>
                ))}
                <button type="button" onClick={() => void openStorageObject(detailsRow)} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800"><FaExternalLinkAlt /> Open in new tab</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {adDetailsRow && (
        <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="admin-confirm-card w-full max-w-3xl overflow-hidden rounded-[2rem] bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-gradient-to-r from-orange-500 to-red-600 px-6 py-4 text-white">
              <div><p className="text-xs font-bold uppercase tracking-[0.24em] text-white/70">Ad details</p><h3 className="mt-1 text-xl font-bold">{adDetailsRow.name}</h3></div>
              <button type="button" onClick={() => setAdDetailsRow(null)} className="rounded-full bg-white/15 p-2 hover:bg-white/25"><FaTimes /></button>
            </div>
            <div className="grid gap-0 md:grid-cols-[0.9fr_1.1fr]">
              <div className="bg-slate-950 p-5">{adDetailsRow.image?.key ? <object data={getPublicS3ObjectUrl(adDetailsRow.image.key)} type={adDetailsRow.image.mimeType || "image/*"} aria-label={adDetailsRow.name} className="h-full max-h-[420px] w-full rounded-2xl object-contain" /> : <div className="grid h-64 place-items-center rounded-2xl bg-white/10 text-white/60">No image</div>}</div>
              <div className="space-y-4 p-6">
                {[["Name", adDetailsRow.name], ["Database object id", adDetailsRow.id], ["Link", adDetailsRow.link], ["Image key", adDetailsRow.image?.key || "No image"], ["Created", new Date(adDetailsRow.createdAt).toLocaleString()], ["Status", adDetailsRow.status]].map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-slate-200 bg-slate-50 p-3"><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 break-all text-sm font-semibold text-slate-800">{value}</p></div>
                ))}
                <a href={adDetailsRow.link} target="_blank" rel="noreferrer" className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800"><FaExternalLinkAlt /> Open link</a>
              </div>
            </div>
          </div>
        </div>
      )}

      {privatePreview && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="admin-confirm-card w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-violet-700 px-6 py-4 text-white">
              <div><p className="text-xs font-bold uppercase tracking-[0.24em] text-white/70">Presigned preview</p><h3 className="mt-1 text-xl font-bold">{privatePreview.row.name}</h3></div>
              <button type="button" onClick={() => setPrivatePreview(null)} className="rounded-full bg-white/15 p-2 hover:bg-white/25"><FaTimes /></button>
            </div>
            <div className="p-5">
              <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-indigo-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 text-sm font-bold text-indigo-800"><FaHourglassHalf /> Expires in {Math.max(0, Math.ceil((privatePreview.expiresAt - nowTick) / 1000))} seconds</div>
                <button type="button" onClick={() => void copyToClipboard(privatePreview.url, "Presigned URL")} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-indigo-700 shadow-sm hover:bg-indigo-100"><FaCopy /> {copiedValue === privatePreview.url ? "Copied" : "Copy URL"}</button>
              </div>
              {(privatePreview.row.mimeType === "application/pdf" || extensionFromName(privatePreview.row.source) === "pdf") ? <iframe title={privatePreview.row.name} src={privatePreview.url} className="h-[70vh] w-full rounded-2xl border" /> : (privatePreview.row.mimeType?.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp"].includes(extensionFromName(privatePreview.row.source))) ? <object data={privatePreview.url} type={privatePreview.row.mimeType || "image/*"} className="h-[70vh] w-full rounded-2xl bg-white" aria-label={privatePreview.row.name} /> : <div className="rounded-2xl border p-8 text-center"><FaFileAlt className="mx-auto mb-3 text-5xl text-slate-400" /><a href={privatePreview.url} target="_blank" rel="noreferrer" className="font-bold text-indigo-600 underline">Open secure file</a></div>}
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
