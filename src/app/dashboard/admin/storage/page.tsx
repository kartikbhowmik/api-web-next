"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCheckCircle,
  FaAws,
  FaBook,
  FaEllipsisH,
  FaExternalLinkAlt,
  FaFileAlt,
  FaFileExport,
  FaFileImport,
  FaFolder,
  FaImage,
  FaLock,
  FaLockOpen,
  FaPlus,
  FaRegEdit,
  FaRegTrashAlt,
  FaSearch,
  FaSpinner,
  FaSync,
  FaTrash,
  FaVideo,
  FaYoutube,
} from "react-icons/fa";

type MainTab = "youtube" | "s3";
type YoutubeFilter = "Total" | "Blogs" | "Classes" | "PYQs" | "Public" | "Private" | "Draft" | "Trash";
type S3Filter = "Total" | "Contact Form" | "Thumbnail" | "User DP" | "Notes" | "Ads" | "Public" | "Private" | "Draft" | "Trash";
type Status = "Public" | "Private" | "Draft" | "Trash";

type StorageRow = {
  id: string;
  name: string;
  source: string;
  size: string;
  type: string;
  visibility: Status;
  date: string;
};

type CardDef<T extends string> = {
  label: T;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  borderClass: string;
  hoverClass: string;
  activeBgClass: string;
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

const youtubePills: YoutubeFilter[] = ["Total", "Blogs", "Classes", "PYQs", "Public", "Private", "Draft", "Trash"];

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

const youtubeRows: StorageRow[] = [
  { id: "y1", name: "Top 10 Algebra Tricks", source: "youtube.com/watch?v=a1", size: "92 MB", type: "Blog", visibility: "Public", date: "02 May 2026" },
  { id: "y2", name: "Physics Crash Lecture", source: "youtube.com/watch?v=b2", size: "1.2 GB", type: "Class", visibility: "Private", date: "06 May 2026" },
  { id: "y3", name: "PYQ Solutions 2020", source: "youtube.com/watch?v=c3", size: "778 MB", type: "PYQs", visibility: "Draft", date: "10 May 2026" },
  { id: "y4", name: "Reasoning Marathon", source: "youtube.com/watch?v=d4", size: "860 MB", type: "Class", visibility: "Public", date: "16 May 2026" },
  { id: "y5", name: "Blog Promo Clip", source: "youtube.com/watch?v=e5", size: "64 MB", type: "Blog", visibility: "Trash", date: "19 May 2026" },
];

const s3Rows: StorageRow[] = [
  { id: "s1", name: "Contact Form", source: "private/imgs/contactForm/img1.jpg", size: "270 KB", type: "Contact Form", visibility: "Private", date: "03 May 2026" },
  { id: "s2", name: "Blog 01", source: "public/imgs/blogs/blog-01.webp", size: "1.3 MB", type: "Thumbnail", visibility: "Public", date: "07 May 2026" },
  { id: "s3", name: "User DP 392", source: "draft/imgs/users/avatar-392.png", size: "830 KB", type: "User DP", visibility: "Draft", date: "11 May 2026" },
  { id: "s4", name: "Class Notes 22", source: "public/docs/notes/sheet-22.pdf", size: "14 MB", type: "Notes", visibility: "Public", date: "15 May 2026" },
  { id: "s5", name: "Homepage Ad 7", source: "trash/videos/ads/homepage-ad-7.mp4", size: "248 MB", type: "Ads", visibility: "Trash", date: "18 May 2026" },
  { id: "s6", name: "Contact Form Backup", source: "public/imgs/contactForm/img2.jpg", size: "286 KB", type: "Contact Form", visibility: "Public", date: "20 May 2026" },
];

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
const statusColors: Record<Status, string> = {
  Public: "text-cyan-600",
  Private: "text-indigo-600",
  Draft: "text-orange-600",
  Trash: "text-rose-600",
};

export default function UploadsAdminPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab") as MainTab | null;
  const activeTab = tabParam && validTabs.has(tabParam) ? tabParam : "youtube";
  const [youtubeCardFilter, setYoutubeCardFilter] = useState<YoutubeFilter>("Total");
  const [youtubePillFilter, setYoutubePillFilter] = useState<YoutubeFilter>("Total");
  const [s3CardFilter, setS3CardFilter] = useState<S3Filter>("Total");
  const [s3PillFilter, setS3PillFilter] = useState<S3Filter>("Total");
  const [searchTerm, setSearchTerm] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [processing, setProcessing] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 5;

  const switchTab = (tab: MainTab) => {
    const params = new URLSearchParams(searchParams.toString());
    if (tab === "youtube") params.delete("tab");
    else params.set("tab", tab);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    setCurrentPage(1);
    setMenuOpenId(null);
  };

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2800);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setSearchTerm("");
    setMenuOpenId(null);
    setCurrentPage(1);
    if (activeTab === "youtube") {
      setYoutubeCardFilter("Total");
      setYoutubePillFilter("Total");
    } else {
      setS3CardFilter("Total");
      setS3PillFilter("Total");
    }
    window.setTimeout(() => {
      setRefreshing(false);
      showToast(`${activeTab === "youtube" ? "Youtube" : "AWS S3"} storage refreshed successfully.`);
    }, 550);
  };

  const runStorageAction = (label: string, message: string) => {
    setProcessing(label);
    setMenuOpenId(null);
    window.setTimeout(() => {
      setProcessing(null);
      showToast(message);
    }, 650);
  };

  const filteredRows = useMemo(() => {
    const baseRows = activeTab === "youtube" ? youtubeRows : s3Rows;
    const q = searchTerm.trim().toLowerCase();

    return baseRows.filter((row) => {
      const matchesSearch = q.length === 0 || [row.name, row.source, row.type, row.date, row.visibility, row.size].some((v) => v.toLowerCase().includes(q));

      if (activeTab === "youtube") {
        const matchYoutube = (filter: YoutubeFilter) =>
          filter === "Total" ||
          (filter === "Blogs" && row.type === "Blog") ||
          (filter === "Classes" && row.type === "Class") ||
          row.type === filter ||
          row.visibility === filter;
        const byCard = matchYoutube(youtubeCardFilter);
        const byPill = matchYoutube(youtubePillFilter);
        return matchesSearch && byCard && byPill;
      }

      const byCard = s3CardFilter === "Total" || row.type === s3CardFilter || row.visibility === s3CardFilter;
      const byPill = s3PillFilter === "Total" || row.type === s3PillFilter || row.visibility === s3PillFilter;
      return matchesSearch && byCard && byPill;
    });
  }, [activeTab, searchTerm, youtubeCardFilter, youtubePillFilter, s3CardFilter, s3PillFilter]);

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
    };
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
    };
    return { y, s };
  }, []);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = filteredRows.slice((safePage - 1) * perPage, safePage * perPage);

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
                activeTab === tab.key
                  ? tab.key === "youtube"
                    ? "border-orange-500 text-orange-500"
                    : "border-emerald-500 text-emerald-600"
                  : "border-transparent text-gray-500 hover:text-gray-800"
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
                    setYoutubePillFilter(item.label as YoutubeFilter);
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
            const def = (activeTab === "youtube" ? youtubeCards : s3Cards).find((d) => d.label === pill)!;
            return (
              <button
                key={pill}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentPage(1);
                  if (activeTab === "youtube") {
                    setYoutubePillFilter(pill as YoutubeFilter);
                    setYoutubeCardFilter(pill as YoutubeFilter);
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

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded border border-gray-800 px-4 text-sm text-gray-900 transition-colors hover:bg-gray-900 hover:text-white">
            <FaPlus /> {activeTab === "youtube" ? "Create" : "Upload"}
            </button>
            {(activeTab === "youtube" || activeTab === "s3") && (
              <>
                <button className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded border border-slate-400 px-4 text-sm text-slate-700 transition-colors hover:bg-slate-100">
                  <FaFileImport /> Import
                </button>
                <button className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded border border-slate-400 px-4 text-sm text-slate-700 transition-colors hover:bg-slate-100">
                  <FaFileExport /> Export
                </button>
              </>
            )}
          </div>
          <div className="flex w-full items-center sm:w-auto">
            <input value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setCurrentPage(1); }} placeholder="Search..." className="h-9 w-full rounded-l border border-gray-300 px-3 text-sm outline-none focus:border-orange-400 sm:w-80" />
            <button className="flex h-9 w-10 cursor-pointer items-center justify-center rounded-r border border-l-0 border-gray-300 text-gray-700 hover:bg-gray-100"><FaSearch /></button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse text-xs">
            <thead>
              <tr className="bg-orange-100 text-left text-slate-800">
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
              {paginatedRows.map((row, idx) => (
                <tr key={row.id} className="transition-colors hover:bg-slate-50">
                  <td className="border border-slate-300 px-4 py-3 text-center">{String((safePage - 1) * perPage + idx + 1).padStart(2, "0")}</td>
                  <td className="border border-slate-300 px-4 py-3 font-medium text-gray-800">{row.name}</td>
                  <td className="border border-slate-300 px-4 py-3">
                    <button className="cursor-pointer text-blue-600 hover:underline">{row.source}</button>
                  </td>
                  <td className="border border-slate-300 px-4 py-3 text-gray-700">{row.size}</td>
                  <td className="border border-slate-300 px-4 py-3 text-gray-600">{row.date}</td>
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
                      <div className={`absolute right-5 z-20 min-w-[140px] rounded border border-gray-200 bg-white p-1 shadow-lg ${idx >= paginatedRows.length - 2 ? "bottom-10" : "top-10"}`}>
                        <button className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs hover:bg-gray-100"><FaExternalLinkAlt className="text-emerald-600" />Open</button>
                        <button className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs hover:bg-gray-100"><FaRegEdit className="text-blue-600" />Edite</button>
                        <button onClick={() => runStorageAction("Moving file to trash...", "Storage item moved to trash.")} className="flex w-full cursor-pointer items-center gap-2 rounded px-3 py-2 text-left text-xs hover:bg-gray-100"><FaRegTrashAlt className="text-rose-600" />Trash</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 pt-2 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-slate-600 sm:text-sm">Showing <b>{filteredRows.length === 0 ? 0 : (safePage - 1) * perPage + 1}-{Math.min(safePage * perPage, filteredRows.length)}</b> records out-of <b>{filteredRows.length}</b>.</span>
          <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1">
            <button disabled={safePage === 1} onClick={(e) => { e.stopPropagation(); setCurrentPage((p) => Math.max(1, p - 1)); }} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors hover:bg-orange-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"><FaArrowLeft /></button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNo) => (
              <button key={pageNo} onClick={(e) => { e.stopPropagation(); setCurrentPage(pageNo); }} className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-orange-400 font-semibold transition-colors ${pageNo === safePage ? "bg-orange-500 text-white" : "bg-white text-orange-500 hover:bg-orange-500 hover:text-white"}`}>{pageNo}</button>
            ))}
            <button disabled={safePage === totalPages} onClick={(e) => { e.stopPropagation(); setCurrentPage((p) => Math.min(totalPages, p + 1)); }} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors hover:bg-orange-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"><FaArrowRight /></button>
          </div>
        </div>
      </div>
      {processing && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-white/70 p-4 backdrop-blur-sm"><div className="admin-processing-card flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-4 text-sm font-semibold text-gray-800 shadow-2xl"><FaSpinner className="animate-spin text-orange-500" />{processing}</div></div>}
      {toast && <div className="pointer-events-none fixed right-4 top-4 z-[80] w-full max-w-sm"><div className="admin-toast relative flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-700 shadow-2xl"><FaCheckCircle className="text-emerald-500" />{toast}</div></div>}
    </section>
  );
}
