"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FaArrowLeft,
  FaArrowRight,
  FaBook,
  FaBookmark,
  FaBoxes,
  FaCheckCircle,
  FaEllipsisH,
  FaExclamationTriangle,
  FaEye,
  FaFileAlt,
  FaFolder,
  FaGlobeAsia,
  FaLayerGroup,
  FaListOl,
  FaLock,
  FaPlus,
  FaQuestionCircle,
  FaRegEdit,
  FaRegTrashAlt,
  FaSearch,
  FaSpinner,
  FaSync,
  FaTrash,
} from "react-icons/fa";

export type PyqAdminTab = "sets" | "pyqs" | "categories" | "subjects" | "chapters";

type Status = "public" | "private" | "draft" | "trash";
type CardFilter = "total" | Status;
type PillFilter = "all" | Status;
type OperationTone = "success" | "danger" | "warning";

type BaseRow = { id: string; name?: string; slug: string; date: string; status: Status };
type SetRow = BaseRow & { name: string; totalQuestions: number; totalFreeUsers: number; totalPaidUsers: number; category: string };
type QuestionRow = BaseRow & { question: string; totalBookmarks: number; setName: string; subject: string; chapter: string; category: string };
type CategoryRow = BaseRow & { name: string; totalSets: number; totalQuestions: number };
type SimpleTaxonomyRow = BaseRow & { name: string; totalQuestions: number };
type Row = SetRow | QuestionRow | CategoryRow | SimpleTaxonomyRow;

type ConfirmAction = {
  title: string;
  message: string;
  confirmText: string;
  tone: "warning" | "danger";
  onConfirm: () => void;
};

type ToastItem = { id: number; message: string; tone: OperationTone };
type PyqsAdminClientProps = { initialTab: PyqAdminTab };

const tabItems = [
  { key: "sets" as const, label: "Sets", icon: FaBoxes, accent: "border-blue-600 text-blue-600" },
  { key: "pyqs" as const, label: "PYQs", icon: FaQuestionCircle, accent: "border-emerald-600 text-emerald-600" },
  { key: "categories" as const, label: "Categories", icon: FaFolder, accent: "border-violet-600 text-violet-600" },
  { key: "subjects" as const, label: "Subjects", icon: FaBook, accent: "border-orange-500 text-orange-600" },
  { key: "chapters" as const, label: "Chapters", icon: FaListOl, accent: "border-cyan-600 text-cyan-600" },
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

const tabSingular: Record<PyqAdminTab, string> = {
  sets: "PYQ Set",
  pyqs: "PYQ",
  categories: "Category",
  subjects: "Subject",
  chapters: "Chapter",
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

const setRowsSeed: SetRow[] = [
  { id: "set-1", name: "SSC GD 2024", slug: "ssc-gd-2024", totalQuestions: 620, totalFreeUsers: 1290, totalPaidUsers: 340, date: "18 May 2026", category: "SSC", status: "public" },
  { id: "set-2", name: "RRB Group D Mega Set", slug: "rrb-group-d-mega-set", totalQuestions: 480, totalFreeUsers: 890, totalPaidUsers: 215, date: "16 May 2026", category: "Railway", status: "public" },
  { id: "set-3", name: "SBI PO Prelims", slug: "sbi-po-prelims", totalQuestions: 300, totalFreeUsers: 412, totalPaidUsers: 188, date: "12 May 2026", category: "Banking", status: "private" },
  { id: "set-4", name: "Indian Army GD", slug: "indian-army-gd", totalQuestions: 260, totalFreeUsers: 376, totalPaidUsers: 94, date: "09 May 2026", category: "Defence", status: "draft" },
  { id: "set-5", name: "Assam Police Archive", slug: "assam-police-archive", totalQuestions: 420, totalFreeUsers: 638, totalPaidUsers: 122, date: "01 May 2026", category: "Assam", status: "trash" },
  { id: "set-6", name: "UP Police Constable", slug: "up-police-constable", totalQuestions: 540, totalFreeUsers: 1170, totalPaidUsers: 290, date: "27 Apr 2026", category: "UP", status: "public" },
];

const questionRowsSeed: QuestionRow[] = [
  { id: "pyq-1", slug: "percentage-basic-ssc-gd", question: "If 35% of a number is 140, what is the number?", totalBookmarks: 224, setName: "ssc-gd", subject: "maths", chapter: "percentage", date: "18 May 2026", category: "SSC", status: "public" },
  { id: "pyq-2", slug: "profit-loss-rrb", question: "A shopkeeper gains 20% after allowing a discount of 10%. Find marked price ratio.", totalBookmarks: 176, setName: "rrb-group-d", subject: "maths", chapter: "profit & loss", date: "17 May 2026", category: "Railway", status: "public" },
  { id: "pyq-3", slug: "coding-decoding-sbi", question: "In a code, BANK is written as CCOM. How will LOAN be written?", totalBookmarks: 151, setName: "sbi-po", subject: "reasoning", chapter: "coding-decoding", date: "15 May 2026", category: "Banking", status: "private" },
  { id: "pyq-4", slug: "polity-adre-g3", question: "Which part of the Constitution deals with Fundamental Duties?", totalBookmarks: 203, setName: "adre-g3", subject: "gk-gs", chapter: "polity", date: "11 May 2026", category: "Assam", status: "draft" },
  { id: "pyq-5", slug: "voice-change-up-police", question: "Choose the correct passive voice of: They are playing football.", totalBookmarks: 89, setName: "up-police", subject: "english", chapter: "voice", date: "06 May 2026", category: "UP", status: "trash" },
  { id: "pyq-6", slug: "vilom-shabd-hindi", question: "'आशा' का विलोम शब्द चुनिए।", totalBookmarks: 132, setName: "assam-tet", subject: "hindi", chapter: "विलोम शब्द", date: "30 Apr 2026", category: "Assam", status: "public" },
];

const categoryRowsSeed: CategoryRow[] = [
  { id: "category-1", name: "SSC", slug: "ssc", totalSets: 14, totalQuestions: 2480, date: "18 May 2026", status: "public" },
  { id: "category-2", name: "Railway", slug: "railway", totalSets: 9, totalQuestions: 1630, date: "16 May 2026", status: "public" },
  { id: "category-3", name: "Banking", slug: "banking", totalSets: 7, totalQuestions: 1190, date: "12 May 2026", status: "private" },
  { id: "category-4", name: "West Bengal", slug: "west-bengal", totalSets: 4, totalQuestions: 620, date: "08 May 2026", status: "draft" },
  { id: "category-5", name: "Defence", slug: "defence", totalSets: 6, totalQuestions: 820, date: "01 May 2026", status: "trash" },
];

const subjectRowsSeed: SimpleTaxonomyRow[] = [
  { id: "subject-1", name: "maths", slug: "maths", totalQuestions: 2180, date: "18 May 2026", status: "public" },
  { id: "subject-2", name: "reasoning", slug: "reasoning", totalQuestions: 1910, date: "15 May 2026", status: "public" },
  { id: "subject-3", name: "gk-gs", slug: "gk-gs", totalQuestions: 1730, date: "12 May 2026", status: "private" },
  { id: "subject-4", name: "english", slug: "english", totalQuestions: 1280, date: "09 May 2026", status: "draft" },
  { id: "subject-5", name: "hindi", slug: "hindi", totalQuestions: 930, date: "03 May 2026", status: "trash" },
];

const chapterRowsSeed: SimpleTaxonomyRow[] = [
  { id: "chapter-1", name: "percentage", slug: "percentage", totalQuestions: 340, date: "18 May 2026", status: "public" },
  { id: "chapter-2", name: "profit & loss", slug: "profit-loss", totalQuestions: 305, date: "16 May 2026", status: "public" },
  { id: "chapter-3", name: "coding-decoding", slug: "coding-decoding", totalQuestions: 298, date: "13 May 2026", status: "private" },
  { id: "chapter-4", name: "syllogism", slug: "syllogism", totalQuestions: 212, date: "10 May 2026", status: "draft" },
  { id: "chapter-5", name: "गद्यांश", slug: "gadyansh", totalQuestions: 120, date: "04 May 2026", status: "trash" },
];

const validTabs = new Set<PyqAdminTab>(["sets", "pyqs", "categories", "subjects", "chapters"]);

function kindFromTab(tab: PyqAdminTab) {
  return tab === "sets" ? "set" : tab === "pyqs" ? "pyq" : tab === "categories" ? "category" : tab === "subjects" ? "subject" : "chapter";
}

function rowSearchBlob(tab: PyqAdminTab, row: Row) {
  if (tab === "sets") {
    const item = row as SetRow;
    return [item.name, item.slug, item.category, item.status, item.date].join(" ").toLowerCase();
  }
  if (tab === "pyqs") {
    const item = row as QuestionRow;
    return [item.question, item.slug, item.setName, item.subject, item.chapter, item.category, item.status, item.date].join(" ").toLowerCase();
  }
  const item = row as CategoryRow | SimpleTaxonomyRow;
  return [item.name, item.slug, item.status, item.date].join(" ").toLowerCase();
}

function LoadingRows() {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: 5 }, (_, index) => <div key={index} className="h-14 animate-pulse rounded-lg bg-slate-100" />)}
    </div>
  );
}

export default function PyqsAdminClient({ initialTab }: PyqsAdminClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loadedTabs, setLoadedTabs] = useState<Set<PyqAdminTab>>(new Set([initialTab]));
  const [tabLoading, setTabLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [cardFilter, setCardFilter] = useState<CardFilter>("total");
  const [pillFilter, setPillFilter] = useState<PillFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [sets, setSets] = useState(setRowsSeed);
  const [pyqs, setPyqs] = useState(questionRowsSeed);
  const [categories, setCategories] = useState(categoryRowsSeed);
  const [subjects, setSubjects] = useState(subjectRowsSeed);
  const [chapters, setChapters] = useState(chapterRowsSeed);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [processing, setProcessing] = useState<{ label: string; tone: OperationTone } | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const perPage = 5;
  const tabParam = searchParams.get("tab") as PyqAdminTab | null;
  const activeTab = tabParam && validTabs.has(tabParam) ? tabParam : "sets";

  const resetFilters = () => {
    setSearch("");
    setCardFilter("total");
    setPillFilter("all");
    setPage(1);
    setOpenMenuId(null);
  };

  const rows = activeTab === "sets" ? sets : activeTab === "pyqs" ? pyqs : activeTab === "categories" ? categories : activeTab === "subjects" ? subjects : chapters;

  const pushToast = (message: string, tone: OperationTone = "success") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), 2800);
  };

  const runWithProcessing = (label: string, tone: OperationTone, action: () => void, message: string) => {
    setProcessing({ label, tone });
    window.setTimeout(() => {
      action();
      setProcessing(null);
      pushToast(message, tone);
    }, 650);
  };

  const refresh = () => {
    setRefreshing(true);
    resetFilters();
    window.setTimeout(() => {
      setRefreshing(false);
      pushToast(`${tabSingular[activeTab]} list refreshed successfully.`);
    }, 550);
  };

  const switchTab = (tab: PyqAdminTab) => {
    resetFilters();
    const params = new URLSearchParams(searchParams.toString());
    if (tab === "sets") params.delete("tab");
    else params.set("tab", tab);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    if (loadedTabs.has(tab)) return;
    setTabLoading(true);
    window.setTimeout(() => {
      setLoadedTabs((prev) => new Set(prev).add(tab));
      setTabLoading(false);
    }, 500);
  };

  const updateRowStatus = (rowId: string, status: Status) => {
    if (activeTab === "sets") setSets((prev) => prev.map((item) => (item.id === rowId ? { ...item, status } : item)));
    if (activeTab === "pyqs") setPyqs((prev) => prev.map((item) => (item.id === rowId ? { ...item, status } : item)));
    if (activeTab === "categories") setCategories((prev) => prev.map((item) => (item.id === rowId ? { ...item, status } : item)));
    if (activeTab === "subjects") setSubjects((prev) => prev.map((item) => (item.id === rowId ? { ...item, status } : item)));
    if (activeTab === "chapters") setChapters((prev) => prev.map((item) => (item.id === rowId ? { ...item, status } : item)));
  };

  const deleteRow = (rowId: string) => {
    if (activeTab === "sets") setSets((prev) => prev.filter((item) => item.id !== rowId));
    if (activeTab === "pyqs") setPyqs((prev) => prev.filter((item) => item.id !== rowId));
    if (activeTab === "categories") setCategories((prev) => prev.filter((item) => item.id !== rowId));
    if (activeTab === "subjects") setSubjects((prev) => prev.filter((item) => item.id !== rowId));
    if (activeTab === "chapters") setChapters((prev) => prev.filter((item) => item.id !== rowId));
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

  const counts = useMemo(() => ({
    total: rows.length,
    public: rows.filter((row) => row.status === "public").length,
    private: rows.filter((row) => row.status === "private").length,
    draft: rows.filter((row) => row.status === "draft").length,
    trash: rows.filter((row) => row.status === "trash").length,
  }), [rows]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * perPage, safePage * perPage);
  const pageButtons = Array.from({ length: totalPages }, (_, index) => index + 1);
  const createHref = `/dashboard/admin/pyqs/create/${kindFromTab(activeTab)}`;

  return (
    <section className="space-y-5 p-2 sm:p-4" onClick={() => setOpenMenuId(null)}>
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-slate-900 p-5 text-white">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-100">Practice content</p>
              <h2 className="mt-2 text-3xl font-bold">PYQ Manager</h2>
              <p className="mt-2 max-w-2xl text-sm text-blue-50">Manage sets, individual questions, categories, subjects, and chapters from one API-ready workspace.</p>
            </div>
            <Link href={createHref} className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm hover:bg-blue-50 sm:w-auto">
              <FaPlus /> Create {tabSingular[activeTab]}
            </Link>
          </div>
        </div>
      </div>

      <nav className="rounded-xl border border-gray-200 bg-white px-4 shadow-sm">
        <div className="flex gap-6 overflow-x-auto">
          {tabItems.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button key={tab.key} type="button" onClick={(event) => { event.stopPropagation(); switchTab(tab.key); }} className={`cursor-pointer whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium transition-all ${active ? tab.accent : "border-transparent text-gray-500 hover:text-gray-800"}`}>
                <span className="inline-flex items-center gap-2"><Icon />{tab.label}</span>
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
            <button key={label} type="button" onClick={() => { setCardFilter(label); setPillFilter(label === "total" ? "all" : label); setPage(1); }} className={`min-w-44 cursor-pointer rounded-xl border p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${active ? `${style.border} ${style.soft}` : "border-gray-200 bg-white"}`}>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-600">{filterLabel[label]}</span>
                <span className={`grid h-10 w-10 place-items-center rounded-full text-white ${style.color}`}><Icon /></span>
              </div>
              <p className={`text-3xl font-bold ${active ? style.text : "text-gray-900"}`}>{counts[label]}</p>
              <p className="mt-1 text-xs text-gray-500">{tabSingular[activeTab]} records</p>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {pillFilters.map((filter) => (
              <button key={filter} type="button" onClick={() => { setPillFilter(filter); setCardFilter(filter === "all" ? "total" : filter); setPage(1); }} className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${pillFilter === filter ? "bg-blue-600 text-white ring-blue-600" : "bg-white text-gray-600 ring-gray-200 hover:bg-gray-50"}`}>
                {filterLabel[filter]}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative min-w-0 sm:w-80">
              <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search..." className="w-full rounded-full border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500" />
            </label>
            <button type="button" onClick={refresh} disabled={refreshing} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-blue-500 hover:text-blue-600 disabled:cursor-wait disabled:opacity-70">
              <FaSync className={refreshing ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
        </div>

        {tabLoading ? <LoadingRows /> : (
          <div className="overflow-x-auto">
            {activeTab === "sets" && <SetsTable rows={paginated as SetRow[]} safePage={safePage} perPage={perPage} openMenuId={openMenuId} setOpenMenuId={setOpenMenuId} setConfirmAction={setConfirmAction} runWithProcessing={runWithProcessing} updateRowStatus={updateRowStatus} deleteRow={deleteRow} />}
            {activeTab === "pyqs" && <QuestionsTable rows={paginated as QuestionRow[]} safePage={safePage} perPage={perPage} openMenuId={openMenuId} setOpenMenuId={setOpenMenuId} setConfirmAction={setConfirmAction} runWithProcessing={runWithProcessing} updateRowStatus={updateRowStatus} deleteRow={deleteRow} />}
            {activeTab === "categories" && <CategoriesTable rows={paginated as CategoryRow[]} safePage={safePage} perPage={perPage} openMenuId={openMenuId} setOpenMenuId={setOpenMenuId} setConfirmAction={setConfirmAction} runWithProcessing={runWithProcessing} updateRowStatus={updateRowStatus} deleteRow={deleteRow} />}
            {activeTab === "subjects" && <TaxonomyTable tab="subjects" rows={paginated as SimpleTaxonomyRow[]} safePage={safePage} perPage={perPage} openMenuId={openMenuId} setOpenMenuId={setOpenMenuId} setConfirmAction={setConfirmAction} runWithProcessing={runWithProcessing} updateRowStatus={updateRowStatus} deleteRow={deleteRow} />}
            {activeTab === "chapters" && <TaxonomyTable tab="chapters" rows={paginated as SimpleTaxonomyRow[]} safePage={safePage} perPage={perPage} openMenuId={openMenuId} setOpenMenuId={setOpenMenuId} setConfirmAction={setConfirmAction} runWithProcessing={runWithProcessing} updateRowStatus={updateRowStatus} deleteRow={deleteRow} />}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-gray-200 p-4 text-xs text-gray-600 sm:flex-row sm:items-center sm:justify-between">
          <p>Showing {(safePage - 1) * perPage + (paginated.length ? 1 : 0)} to {(safePage - 1) * perPage + paginated.length} of {filtered.length} entries.</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPage((prev) => Math.max(1, prev - 1))} disabled={safePage === 1} className="cursor-pointer rounded-md border border-gray-300 p-2 disabled:cursor-not-allowed disabled:opacity-40"><FaArrowLeft /></button>
            {pageButtons.map((num) => <button key={num} type="button" onClick={() => setPage(num)} className={`cursor-pointer rounded-md border px-3 py-1 ${num === safePage ? "border-blue-200 bg-blue-50 text-blue-700" : "border-gray-300 text-gray-700"}`}>{num}</button>)}
            <button type="button" onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))} disabled={safePage === totalPages} className="cursor-pointer rounded-md border border-gray-300 p-2 disabled:cursor-not-allowed disabled:opacity-40"><FaArrowRight /></button>
          </div>
        </div>
      </div>

      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-2xl">
            <h3 className="text-lg font-semibold text-gray-900">{confirmAction.title}</h3>
            <p className="mt-2 text-sm text-gray-600">{confirmAction.message}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmAction(null)} className="cursor-pointer rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
              <button type="button" onClick={() => { confirmAction.onConfirm(); setConfirmAction(null); }} className={`cursor-pointer rounded-md px-4 py-2 text-sm font-semibold text-white ${confirmAction.tone === "danger" ? "bg-rose-600 hover:bg-rose-700" : "bg-orange-500 hover:bg-orange-600"}`}>{confirmAction.confirmText}</button>
            </div>
          </div>
        </div>
      )}

      {processing && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-white/70 p-4 backdrop-blur-sm">
          <div className="admin-processing-card flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-4 text-sm font-semibold text-gray-800 shadow-2xl">
            <FaSpinner className={`animate-spin ${processing.tone === "danger" ? "text-rose-600" : processing.tone === "warning" ? "text-orange-500" : "text-emerald-600"}`} />{processing.label}
          </div>
        </div>
      )}

      <div className="pointer-events-none fixed right-4 top-4 z-[80] flex w-full max-w-sm flex-col gap-2">
        {toasts.map((toast) => (
          <div key={toast.id} className={`admin-toast relative flex items-start gap-3 rounded-2xl border bg-white px-4 py-3 text-sm font-semibold shadow-2xl ${toast.tone === "danger" ? "border-rose-200 bg-rose-50 text-rose-800" : toast.tone === "warning" ? "border-orange-200 bg-orange-50 text-orange-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
            <span className={`mt-0.5 grid h-5 w-5 place-items-center rounded-full text-white ${toast.tone === "danger" ? "bg-rose-600" : toast.tone === "warning" ? "bg-orange-500" : "bg-emerald-600"}`}>{toast.tone === "danger" || toast.tone === "warning" ? <FaExclamationTriangle className="text-[10px]" /> : <FaCheckCircle className="text-xs" />}</span>{toast.message}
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
  runWithProcessing: (label: string, tone: OperationTone, action: () => void, message: string) => void;
  updateRowStatus: (rowId: string, status: Status) => void;
  deleteRow: (rowId: string) => void;
};

function SetsTable({ rows, ...props }: TableCommonProps & { rows: SetRow[] }) {
  return (
    <table className="w-full min-w-[1160px] text-left text-xs">
      <TableHead columns={["S.No", "Name", "Total Questions", "Free Users", "Paid Users", "Date", "Category", "Status", "Actions"]} />
      <tbody>{rows.map((row, index) => <tr key={row.id} className="border-b last:border-b-0 hover:bg-gray-50"><td className="px-3 py-3">{(props.safePage - 1) * props.perPage + index + 1}</td><NameCell name={row.name} slug={row.slug} /><td className="px-3 py-3">{row.totalQuestions}</td><td className="px-3 py-3">{row.totalFreeUsers}</td><td className="px-3 py-3">{row.totalPaidUsers}</td><td className="px-3 py-3 text-gray-600">{row.date}</td><td className="px-3 py-3"><CategoryPill value={row.category} /></td><td className="px-3 py-3"><StatusPill status={row.status} /></td><td className="relative px-3 py-3 text-right"><ActionMenu tab="sets" row={row} {...props} /></td></tr>)}</tbody>
    </table>
  );
}

function QuestionsTable({ rows, ...props }: TableCommonProps & { rows: QuestionRow[] }) {
  return (
    <table className="w-full min-w-[1320px] text-left text-xs">
      <TableHead columns={["S.No", "Question", "Bookmarks", "Set Name", "Subject", "Chapter", "Date", "Category", "Status", "Actions"]} />
      <tbody>{rows.map((row, index) => <tr key={row.id} className="border-b last:border-b-0 hover:bg-gray-50"><td className="px-3 py-3">{(props.safePage - 1) * props.perPage + index + 1}</td><td className="px-3 py-3"><div className="max-w-md font-semibold text-gray-900">{row.question}</div><div className="text-xs text-gray-500">{row.slug}</div></td><td className="px-3 py-3"><span className="inline-flex items-center gap-1"><FaBookmark className="text-blue-500" />{row.totalBookmarks}</span></td><td className="px-3 py-3">{row.setName}</td><td className="px-3 py-3"><CategoryPill value={row.subject} /></td><td className="px-3 py-3">{row.chapter}</td><td className="px-3 py-3 text-gray-600">{row.date}</td><td className="px-3 py-3"><CategoryPill value={row.category} /></td><td className="px-3 py-3"><StatusPill status={row.status} /></td><td className="relative px-3 py-3 text-right"><ActionMenu tab="pyqs" row={row} {...props} /></td></tr>)}</tbody>
    </table>
  );
}

function CategoriesTable({ rows, ...props }: TableCommonProps & { rows: CategoryRow[] }) {
  return (
    <table className="w-full min-w-[920px] text-left text-xs">
      <TableHead columns={["S.No", "Name", "Total Sets", "Total Questions", "Date", "Status", "Actions"]} />
      <tbody>{rows.map((row, index) => <tr key={row.id} className="border-b last:border-b-0 hover:bg-gray-50"><td className="px-3 py-3">{(props.safePage - 1) * props.perPage + index + 1}</td><NameCell name={row.name} slug={row.slug} /><td className="px-3 py-3">{row.totalSets}</td><td className="px-3 py-3">{row.totalQuestions}</td><td className="px-3 py-3 text-gray-600">{row.date}</td><td className="px-3 py-3"><StatusPill status={row.status} /></td><td className="relative px-3 py-3 text-right"><ActionMenu tab="categories" row={row} {...props} /></td></tr>)}</tbody>
    </table>
  );
}

function TaxonomyTable({ tab, rows, ...props }: TableCommonProps & { tab: "subjects" | "chapters"; rows: SimpleTaxonomyRow[] }) {
  return (
    <table className="w-full min-w-[820px] text-left text-xs">
      <TableHead columns={["S.No", "Name", "Total Questions", "Date", "Status", "Actions"]} />
      <tbody>{rows.map((row, index) => <tr key={row.id} className="border-b last:border-b-0 hover:bg-gray-50"><td className="px-3 py-3">{(props.safePage - 1) * props.perPage + index + 1}</td><NameCell name={row.name} slug={row.slug} /><td className="px-3 py-3">{row.totalQuestions}</td><td className="px-3 py-3 text-gray-600">{row.date}</td><td className="px-3 py-3"><StatusPill status={row.status} /></td><td className="relative px-3 py-3 text-right"><ActionMenu tab={tab} row={row} {...props} /></td></tr>)}</tbody>
    </table>
  );
}

function TableHead({ columns }: { columns: string[] }) {
  return <thead><tr className="border-b bg-gray-50 text-xs uppercase text-gray-500">{columns.map((column) => <th key={column} className={`px-3 py-3 ${column === "Actions" ? "text-right" : ""}`}>{column}</th>)}</tr></thead>;
}

function NameCell({ name, slug }: { name: string; slug: string }) {
  return <td className="px-3 py-3"><div className="font-semibold text-gray-900">{name}</div><div className="text-xs text-gray-500">{slug}</div></td>;
}

function CategoryPill({ value }: { value: string }) {
  return <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{value}</span>;
}

function StatusPill({ status }: { status: Status }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${statusColor[status]}`}>{filterLabel[status]}</span>;
}

function ActionMenu({ tab, row, openMenuId, setOpenMenuId, setConfirmAction, runWithProcessing, updateRowStatus, deleteRow }: TableCommonProps & { tab: PyqAdminTab; row: Row }) {
  const itemName = tabSingular[tab];
  const kind = kindFromTab(tab);
  return (
    <>
      <button type="button" className="cursor-pointer rounded-md p-2 text-gray-500 hover:bg-gray-100" onClick={(event) => { event.stopPropagation(); setOpenMenuId(openMenuId === row.id ? null : row.id); }}><FaEllipsisH /></button>
      {openMenuId === row.id && (
        <div className="absolute right-3 top-10 z-20 w-40 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
          <Link href={`/dashboard/admin/pyqs/view/${kind}/${row.id}`} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-blue-600 hover:bg-blue-50"><FaEye /> View</Link>
          <Link href={`/dashboard/admin/pyqs/edit/${kind}/${row.id}`} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-emerald-600 hover:bg-emerald-50"><FaRegEdit /> Edit</Link>
          {row.status === "trash" ? (
            <button type="button" onClick={() => { setConfirmAction({ title: `Delete ${itemName}`, message: `This will permanently remove this ${itemName.toLowerCase()}. This action cannot be undone.`, confirmText: "Delete", tone: "danger", onConfirm: () => runWithProcessing(`Deleting ${itemName.toLowerCase()}...`, "danger", () => deleteRow(row.id), `${itemName} deleted successfully.`) }); setOpenMenuId(null); }} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-rose-600 hover:bg-rose-50"><FaRegTrashAlt /> Delete</button>
          ) : (
            <button type="button" onClick={() => { setConfirmAction({ title: `Move ${itemName} to Trash`, message: `This ${itemName.toLowerCase()} will be moved to trash and can be deleted permanently later.`, confirmText: "Move to Trash", tone: "warning", onConfirm: () => runWithProcessing(`Moving ${itemName.toLowerCase()} to trash...`, "warning", () => updateRowStatus(row.id, "trash"), `${itemName} moved to trash successfully.`) }); setOpenMenuId(null); }} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-orange-600 hover:bg-orange-50"><FaTrash /> Trash</button>
          )}
        </div>
      )}
    </>
  );
}
