"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FaArrowLeft,
  FaArrowRight,
  FaBlog,
  FaEllipsisH,
  FaEye,
  FaFolder,
  FaPenNib,
  FaPlus,
  FaRegEdit,
  FaRegTrashAlt,
  FaSearch,
  FaSync,
  FaTags,
  FaTimes,
  FaTrash,
} from "react-icons/fa";

type TabKey = "blogs" | "categories" | "tags";
type Status = "Public" | "Private" | "Draft" | "Trash";
type CardFilter = "Total" | Status;
type PillFilter = "All" | Status;

type BlogRow = {
  id: string;
  title: string;
  slug: string;
  bookmarks: number;
  likes: number;
  comments: number;
  category: string;
  tags: string[];
  date: string;
  status: Status;
};

type TaxonomyRow = {
  id: string;
  name: string;
  slug: string;
  totalBlogs: number;
  date: string;
  status: Status;
};
type ConfirmAction = { title: string; message: string; confirmText: string; tone: "warning" | "danger"; onConfirm: () => void };
type ToastItem = { id: number; message: string; tone: "success" | "danger" };

const tabs = [
  { key: "blogs" as const, label: "Blogs", icon: FaBlog, activeClass: "border-blue-600 text-blue-600" },
  { key: "categories" as const, label: "Categories", icon: FaFolder, activeClass: "border-emerald-600 text-emerald-600" },
  { key: "tags" as const, label: "Tags", icon: FaTags, activeClass: "border-violet-600 text-violet-600" },
];

const pills: PillFilter[] = ["All", "Public", "Private", "Draft", "Trash"];
const cards: CardFilter[] = ["Total", "Public", "Private", "Draft", "Trash"];

const blogsSeed: BlogRow[] = [
  { id: "b1", title: "RRB NTPC 2026 Preparation Strategy", slug: "rrb-ntpc-2026-preparation-strategy", bookmarks: 142, likes: 320, comments: 23, category: "Tips & Tricks", tags: ["rrb", "chsl", "gd"], date: "12 May 2026", status: "Public" },
  { id: "b2", title: "SSC MTS Admit Card Region-wise Download", slug: "ssc-mts-admit-card-region-wise-download", bookmarks: 76, likes: 144, comments: 16, category: "Admit Cards", tags: ["mts"], date: "10 May 2026", status: "Public" },
  { id: "b3", title: "SBI Clerk Vacancy 2026: Full Details", slug: "sbi-clerk-vacancy-2026-full-details", bookmarks: 98, likes: 207, comments: 30, category: "Recruitments", tags: ["sbi", "ipo"], date: "09 May 2026", status: "Private" },
  { id: "b4", title: "Constable Result Cutoff Analysis", slug: "constable-result-cutoff-analysis", bookmarks: 54, likes: 110, comments: 9, category: "Results", tags: ["constable"], date: "07 May 2026", status: "Draft" },
  { id: "b5", title: "Railway Group D Answer Key Objection Guide", slug: "railway-group-d-answer-key-objection-guide", bookmarks: 61, likes: 90, comments: 8, category: "Answer Keys", tags: ["rrb"], date: "06 May 2026", status: "Trash" },
  { id: "b6", title: "How to Crack SSC GD in First Attempt", slug: "how-to-crack-ssc-gd-in-first-attempt", bookmarks: 34, likes: 78, comments: 2, category: "Tips & Tricks", tags: [], date: "04 May 2026", status: "Public" },
];

const categoriesSeed: TaxonomyRow[] = [
  { id: "c1", name: "Recruitments", slug: "recruitments", totalBlogs: 18, date: "12 May 2026", status: "Public" },
  { id: "c2", name: "Admit Cards", slug: "admit-cards", totalBlogs: 10, date: "10 May 2026", status: "Public" },
  { id: "c3", name: "Answer Keys", slug: "answer-keys", totalBlogs: 8, date: "07 May 2026", status: "Private" },
  { id: "c4", name: "Results", slug: "results", totalBlogs: 13, date: "04 May 2026", status: "Draft" },
  { id: "c5", name: "Tips & Tricks", slug: "tips-and-tricks", totalBlogs: 22, date: "01 May 2026", status: "Trash" },
];

const tagsSeed: TaxonomyRow[] = [
  { id: "t1", name: "gd", slug: "gd", totalBlogs: 14, date: "12 May 2026", status: "Public" },
  { id: "t2", name: "constable", slug: "constable", totalBlogs: 7, date: "11 May 2026", status: "Private" },
  { id: "t3", name: "sbi", slug: "sbi", totalBlogs: 9, date: "08 May 2026", status: "Draft" },
  { id: "t4", name: "rrb", slug: "rrb", totalBlogs: 15, date: "06 May 2026", status: "Public" },
  { id: "t5", name: "ipo", slug: "ipo", totalBlogs: 4, date: "03 May 2026", status: "Trash" },
];

const statusColor: Record<Status, string> = {
  Public: "text-cyan-600",
  Private: "text-indigo-600",
  Draft: "text-orange-600",
  Trash: "text-rose-600",
};

export default function BlogsAdminPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("blogs");
  const [cardFilter, setCardFilter] = useState<CardFilter>("Total");
  const [pillFilter, setPillFilter] = useState<PillFilter>("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [blogs, setBlogs] = useState(blogsSeed);
  const [categories, setCategories] = useState(categoriesSeed);
  const [tags, setTags] = useState(tagsSeed);
  const [activeBlog, setActiveBlog] = useState<BlogRow | null>(null);
  const [taxonomyModal, setTaxonomyModal] = useState<{ tab: "categories" | "tags"; id: string | null; name: string; slug: string; status: Status } | null>(null);
  const [taxonomyErrors, setTaxonomyErrors] = useState<{ name?: string; slug?: string }>({});
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const perPage = 5;
  const pushToast = (message: string, tone: "success" | "danger" = "success") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), 2200);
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

  const rows = activeTab === "blogs" ? blogs : activeTab === "categories" ? categories : tags;

  const refresh = () => {
    setSearch("");
    setCardFilter("Total");
    setPillFilter("All");
    setPage(1);
    setOpenMenuId(null);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return rows.filter((row) => {
      const matchCard = cardFilter === "Total" || row.status === cardFilter;
      const matchPill = pillFilter === "All" || row.status === pillFilter;

      const searchBlob =
        activeTab === "blogs"
          ? [row.title, row.slug, row.category, row.tags.join(", "), row.status, row.date].join(" ").toLowerCase()
          : [row.name, row.slug, row.status, row.date].join(" ").toLowerCase();

      const matchSearch = q === "" || searchBlob.includes(q);
      return matchCard && matchPill && matchSearch;
    });
  }, [rows, activeTab, cardFilter, pillFilter, search]);

  const counts = useMemo(() => ({
    Total: rows.length,
    Public: rows.filter((r) => r.status === "Public").length,
    Private: rows.filter((r) => r.status === "Private").length,
    Draft: rows.filter((r) => r.status === "Draft").length,
    Trash: rows.filter((r) => r.status === "Trash").length,
  }), [rows]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * perPage, safePage * perPage);
  const pageButtons = Array.from({ length: totalPages }, (_, i) => i + 1);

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
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveTab(tab.key);
                  refresh();
                }}
                className={`cursor-pointer whitespace-nowrap border-b-2 px-1 py-3 text-sm font-medium transition-all ${active ? tab.activeClass : "border-transparent text-gray-500 hover:text-gray-800"}`}
              >
                <span className="inline-flex items-center gap-2"><Icon />{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((label) => (
          <button key={label} type="button" onClick={() => { setCardFilter(label); setPillFilter(label === "Total" ? "All" : label); setPage(1); }} className="cursor-pointer rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="mb-2 flex items-center justify-between"><span className="text-sm font-medium text-gray-600">{label}</span><FaPenNib className="text-gray-400" /></div>
            <p className={`text-2xl font-bold ${cardFilter === label ? "text-blue-600" : "text-gray-800"}`}>{counts[label]}</p>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={refresh} className="cursor-pointer rounded-full border border-gray-300 p-2 text-gray-500 transition hover:border-blue-500 hover:text-blue-600"><FaSync /></button>
            {pills.map((pill) => (
              <button key={pill} type="button" onClick={() => { setPillFilter(pill); setCardFilter(pill === "All" ? "Total" : pill); setPage(1); }} className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium transition ${pillFilter === pill ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-600"}`}>{pill}</button>
            ))}
          </div>
          <div className="flex w-full items-center gap-2 md:w-auto">
            {activeTab === "blogs" ? (
              <Link href="/dashboard/admin/blogs/create" className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                <FaPlus /> Create Blog
              </Link>
            ) : (
              <button type="button" onClick={() => { setTaxonomyErrors({}); setTaxonomyModal({ tab: activeTab, id: null, name: "", slug: "", status: "Draft" }); }} className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                <FaPlus /> {activeTab === "categories" ? "Create Category" : "Create Tag"}
              </button>
            )}
          <div className="relative w-full md:w-72">
            <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder={`Search ${activeTab}...`} className="w-full rounded-full border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none" />
          </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {activeTab === "blogs" ? (
            <table className="min-w-[1100px] w-full text-left text-sm">
              <thead><tr className="border-b bg-gray-50 text-xs uppercase text-gray-500"><th className="px-3 py-3">S.No</th><th className="px-3 py-3">Title</th><th className="px-3 py-3">Slug</th><th className="px-3 py-3">Bookmarks</th><th className="px-3 py-3">Likes</th><th className="px-3 py-3">Comments</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Tags</th><th className="px-3 py-3">Date</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Actions</th></tr></thead>
              <tbody>
                {paginated.map((row, idx) => (
                  <tr key={row.id} className="border-b last:border-b-0 hover:bg-gray-50">
                    <td className="px-3 py-3">{(safePage - 1) * perPage + idx + 1}</td><td className="px-3 py-3 font-medium text-blue-700 hover:underline cursor-pointer">{row.title}</td><td className="px-3 py-3 text-blue-600 hover:underline cursor-pointer">{row.slug}</td><td className="px-3 py-3">{row.bookmarks}</td><td className="px-3 py-3">{row.likes}</td><td className="px-3 py-3">{row.comments}</td><td className="px-3 py-3">{row.category}</td><td className="px-3 py-3">{row.tags.length ? row.tags.join(", ") : "—"}</td><td className="px-3 py-3">{row.date}</td><td className={`px-3 py-3 font-medium ${statusColor[row.status]}`}>{row.status}</td>
                    <td className="relative px-3 py-3 text-right">
                      <button type="button" className="cursor-pointer rounded-md p-2 text-gray-500 hover:bg-gray-100" onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === row.id ? null : row.id); }}><FaEllipsisH /></button>
                      {openMenuId === row.id && <div className="absolute right-3 top-10 z-20 w-36 rounded-lg border bg-white p-1 shadow-lg"><button onClick={() => { setActiveBlog(row); setOpenMenuId(null); }} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-blue-600 hover:bg-blue-50"><FaEye />View</button><Link href={`/dashboard/admin/blogs/edit/${row.id}`} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-emerald-600 hover:bg-emerald-50"><FaRegEdit />Edit</Link>{row.status === "Trash" ? <button onClick={() => { setConfirmAction({ title: "Delete Blog", message: "This will permanently delete the blog. This action cannot be undone.", confirmText: "Delete", tone: "danger", onConfirm: () => { setBlogs((prev) => prev.filter((item) => item.id !== row.id)); pushToast("Blog deleted successfully."); } }); setOpenMenuId(null); }} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"><FaRegTrashAlt />Delete</button> : <button onClick={() => { setConfirmAction({ title: "Move Blog to Trash", message: "This blog will be moved to trash and can be deleted permanently later.", confirmText: "Move to Trash", tone: "warning", onConfirm: () => { setBlogs((prev) => prev.map((item) => item.id === row.id ? { ...item, status: "Trash" } : item)); pushToast("Blog moved to trash successfully."); } }); setOpenMenuId(null); }} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-orange-600 hover:bg-orange-50"><FaTrash />Trash</button>}</div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="min-w-[900px] w-full text-left text-sm">
              <thead><tr className="border-b bg-gray-50 text-xs uppercase text-gray-500"><th className="px-3 py-3">S.No</th><th className="px-3 py-3">Name</th><th className="px-3 py-3">Slug</th><th className="px-3 py-3">Total Blogs</th><th className="px-3 py-3">Date</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Actions</th></tr></thead>
              <tbody>
                {paginated.map((row, idx) => (
                  <tr key={row.id} className="border-b last:border-b-0 hover:bg-gray-50">
                    <td className="px-3 py-3">{(safePage - 1) * perPage + idx + 1}</td><td className="px-3 py-3 font-medium text-blue-700 hover:underline cursor-pointer">{row.name}</td><td className="px-3 py-3 text-blue-600 hover:underline cursor-pointer">{row.slug}</td><td className="px-3 py-3">{row.totalBlogs}</td><td className="px-3 py-3">{row.date}</td><td className={`px-3 py-3 font-medium ${statusColor[row.status]}`}>{row.status}</td>
                    <td className="relative px-3 py-3 text-right"><button type="button" className="cursor-pointer rounded-md p-2 text-gray-500 hover:bg-gray-100" onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === row.id ? null : row.id); }}><FaEllipsisH /></button>{openMenuId === row.id && <div className="absolute right-3 top-10 z-20 w-36 rounded-lg border bg-white p-1 shadow-lg"><button className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-blue-600 hover:bg-blue-50"><FaEye />View</button><button onClick={() => { setTaxonomyErrors({}); setTaxonomyModal({ tab: activeTab, id: row.id, name: row.name, slug: row.slug, status: row.status }); setOpenMenuId(null); }} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-emerald-600 hover:bg-emerald-50"><FaRegEdit />Edit</button>{row.status === "Trash" ? <button onClick={() => { setConfirmAction({ title: `Delete ${activeTab === "categories" ? "Category" : "Tag"}`, message: "This will permanently remove this item.", confirmText: "Delete", tone: "danger", onConfirm: () => { if (activeTab === "categories") setCategories((prev) => prev.filter((item) => item.id !== row.id)); else setTags((prev) => prev.filter((item) => item.id !== row.id)); pushToast(`${activeTab === "categories" ? "Category" : "Tag"} deleted successfully.`); } }); setOpenMenuId(null); }} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"><FaRegTrashAlt />Delete</button> : <button onClick={() => { setConfirmAction({ title: `Move ${activeTab === "categories" ? "Category" : "Tag"} to Trash`, message: "This item will be moved to trash.", confirmText: "Move to Trash", tone: "warning", onConfirm: () => { if (activeTab === "categories") setCategories((prev) => prev.map((item) => item.id === row.id ? { ...item, status: "Trash" } : item)); else setTags((prev) => prev.map((item) => item.id === row.id ? { ...item, status: "Trash" } : item)); pushToast(`${activeTab === "categories" ? "Category" : "Tag"} moved to trash successfully.`); } }); setOpenMenuId(null); }} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-orange-600 hover:bg-orange-50"><FaTrash />Trash</button>}</div>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-gray-200 pt-4 text-xs text-gray-600 sm:flex-row sm:items-center sm:justify-between">
          <p>Showing {(safePage - 1) * perPage + (paginated.length ? 1 : 0)} to {(safePage - 1) * perPage + paginated.length} of {filtered.length} entries.</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage === 1} className="cursor-pointer rounded-md border border-gray-300 p-2 disabled:cursor-not-allowed disabled:opacity-40"><FaArrowLeft /></button>
            {pageButtons.map((num) => <button key={num} type="button" onClick={() => setPage(num)} className={`cursor-pointer rounded-md border px-3 py-1 ${num === safePage ? "border-blue-200 bg-blue-50 text-blue-700" : "border-gray-300 text-gray-700"}`}>{num}</button>)}
            <button type="button" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={safePage === totalPages} className="cursor-pointer rounded-md border border-gray-300 p-2 disabled:cursor-not-allowed disabled:opacity-40"><FaArrowRight /></button>
          </div>
        </div>
      </div>
      {activeBlog && <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"><div className="w-full max-w-2xl rounded-xl bg-white p-5"><div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-semibold">Blog Details</h3><button onClick={() => setActiveBlog(null)} className="rounded-md p-2 hover:bg-gray-100"><FaTimes /></button></div><div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2"><p><span className="font-semibold">Title:</span> {activeBlog.title}</p><p><span className="font-semibold">Slug:</span> {activeBlog.slug}</p><p><span className="font-semibold">Description:</span> {activeBlog.title}</p><p><span className="font-semibold">Meta Description:</span> {activeBlog.title}</p><p><span className="font-semibold">Category:</span> {activeBlog.category}</p><p><span className="font-semibold">Tags:</span> {activeBlog.tags.join(", ") || "—"}</p><p><span className="font-semibold">Total Bookmarks:</span> {activeBlog.bookmarks}</p><p><span className="font-semibold">Total Likes:</span> {activeBlog.likes}</p><p><span className="font-semibold">Total Comments:</span> {activeBlog.comments}</p><p><span className="font-semibold">Status:</span> {activeBlog.status}</p><p><span className="font-semibold">Allow Comments:</span> Yes</p><p><span className="font-semibold">Show Comments:</span> Yes</p></div></div></div>}
      {taxonomyModal && <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"><div className="w-full max-w-md rounded-xl bg-white p-5"><div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-semibold">{taxonomyModal.id ? "Edit" : "Create"} {taxonomyModal.tab === "categories" ? "Category" : "Tag"}</h3><button onClick={() => { setTaxonomyErrors({}); setTaxonomyModal(null); }} className="rounded-md p-2 hover:bg-gray-100"><FaTimes /></button></div><div className="space-y-3"><div><input value={taxonomyModal.name} onChange={(e) => { setTaxonomyModal({ ...taxonomyModal, name: e.target.value }); if (taxonomyErrors.name) setTaxonomyErrors((prev) => ({ ...prev, name: undefined })); }} placeholder="Name" className={`w-full rounded-md border p-2 text-sm ${taxonomyErrors.name ? "border-rose-500" : "border-gray-300"}`} />{taxonomyErrors.name && <p className="mt-1 text-xs text-rose-600">{taxonomyErrors.name}</p>}</div><div><input value={taxonomyModal.slug} onChange={(e) => { setTaxonomyModal({ ...taxonomyModal, slug: e.target.value }); if (taxonomyErrors.slug) setTaxonomyErrors((prev) => ({ ...prev, slug: undefined })); }} placeholder="Slug" className={`w-full rounded-md border p-2 text-sm ${taxonomyErrors.slug ? "border-rose-500" : "border-gray-300"}`} />{taxonomyErrors.slug && <p className="mt-1 text-xs text-rose-600">{taxonomyErrors.slug}</p>}</div><select value={taxonomyModal.status} onChange={(e) => setTaxonomyModal({ ...taxonomyModal, status: e.target.value as Status })} className="w-full rounded-md border border-gray-300 p-2 text-sm">{["Public", "Private", "Draft", "Trash"].map((status) => <option key={status}>{status}</option>)}</select><button type="button" onClick={() => { if (!validateTaxonomyForm()) return; const target = taxonomyModal.tab === "categories" ? setCategories : setTags; const cleanName = taxonomyModal.name.trim(); const cleanSlug = taxonomyModal.slug.trim(); target((prev) => taxonomyModal.id ? prev.map((item) => item.id === taxonomyModal.id ? { ...item, name: cleanName, slug: cleanSlug, status: taxonomyModal.status } : item) : [{ id: `${taxonomyModal.tab}-${Date.now()}`, name: cleanName, slug: cleanSlug, status: taxonomyModal.status, totalBlogs: 0, date: "26 May 2026" }, ...prev]); pushToast(`${taxonomyModal.tab === "categories" ? "Category" : "Tag"} ${taxonomyModal.id ? "updated" : "created"} successfully.`); setTaxonomyErrors({}); setTaxonomyModal(null); }} className="w-full cursor-pointer rounded-md bg-blue-600 py-2 text-sm font-semibold text-white">Save</button></div></div></div>}
      {confirmAction && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"><div className="w-full max-w-md scale-100 rounded-2xl bg-white p-5 shadow-2xl transition-all duration-200 animate-in fade-in zoom-in-95"><h3 className="text-lg font-semibold text-gray-900">{confirmAction.title}</h3><p className="mt-2 text-sm text-gray-600">{confirmAction.message}</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setConfirmAction(null)} className="cursor-pointer rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button><button type="button" onClick={() => { confirmAction.onConfirm(); setConfirmAction(null); }} className={`cursor-pointer rounded-md px-4 py-2 text-sm font-semibold text-white ${confirmAction.tone === "danger" ? "bg-rose-600 hover:bg-rose-700" : "bg-orange-500 hover:bg-orange-600"}`}>{confirmAction.confirmText}</button></div></div></div>}
      <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-full max-w-sm flex-col gap-2">
        {toasts.map((toast) => <div key={toast.id} className={`rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-top-2 ${toast.tone === "danger" ? "bg-rose-600" : "bg-emerald-600"}`}>{toast.message}</div>)}
      </div>
    </section>
  );
}
