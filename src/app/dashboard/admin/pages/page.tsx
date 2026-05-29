"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FaCheckCircle, FaEye, FaFileAlt, FaGlobe, FaLock, FaPenNib, FaPlus, FaRegEdit, FaRegTrashAlt, FaSearch, FaSpinner, FaSyncAlt, FaTimes } from "react-icons/fa";

type PageStatus = "Public" | "Private" | "Draft" | "Trash";
type PageFilter = "All" | PageStatus;

type PageSummaryCard = {
  label: PageFilter;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  borderClass: string;
  hoverClass: string;
  activeBgClass: string;
};

type PageRow = {
  id: string;
  title: string;
  slug: string;
  status: PageStatus;
  date: string;
};

type EditablePage = Omit<PageRow, "id">;

const pageSummaryCards: PageSummaryCard[] = [
  { label: "All", icon: FaFileAlt, colorClass: "text-blue-500", borderClass: "border-blue-500", hoverClass: "hover:bg-blue-500", activeBgClass: "bg-blue-500" },
  { label: "Public", icon: FaGlobe, colorClass: "text-emerald-500", borderClass: "border-emerald-500", hoverClass: "hover:bg-emerald-500", activeBgClass: "bg-emerald-500" },
  { label: "Private", icon: FaLock, colorClass: "text-violet-500", borderClass: "border-violet-500", hoverClass: "hover:bg-violet-500", activeBgClass: "bg-violet-500" },
  { label: "Draft", icon: FaPenNib, colorClass: "text-amber-500", borderClass: "border-amber-500", hoverClass: "hover:bg-amber-500", activeBgClass: "bg-amber-500" },
  { label: "Trash", icon: FaRegTrashAlt, colorClass: "text-rose-500", borderClass: "border-rose-500", hoverClass: "hover:bg-rose-500", activeBgClass: "bg-rose-500" },
];

const initialPages: PageRow[] = [
  { id: "p1", title: "About Us", slug: "about-us", status: "Public", date: "12 May 2026" },
  { id: "p2", title: "Privacy Policy", slug: "privacy-policy", status: "Public", date: "09 May 2026" },
  { id: "p3", title: "Terms & Conditions", slug: "terms-and-conditions", status: "Private", date: "06 May 2026" },
  { id: "p4", title: "Refund Policy", slug: "refund-policy", status: "Draft", date: "02 May 2026" },
  { id: "p5", title: "Landing Campaign - Summer", slug: "landing-campaign-summer", status: "Trash", date: "30 Apr 2026" },
  { id: "p6", title: "FAQ", slug: "faq", status: "Public", date: "26 Apr 2026" },
  { id: "p7", title: "Careers", slug: "careers", status: "Private", date: "21 Apr 2026" },
  { id: "p8", title: "Cookie Policy", slug: "cookie-policy", status: "Trash", date: "20 Apr 2026" },
  { id: "p9", title: "Affiliate Terms", slug: "affiliate-terms", status: "Draft", date: "16 Apr 2026" },
];

const statusPillClassMap: Record<PageStatus, string> = {
  Public: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Private: "bg-violet-100 text-violet-700 border-violet-200",
  Draft: "bg-amber-100 text-amber-700 border-amber-200",
  Trash: "bg-rose-100 text-rose-700 border-rose-200",
};

export default function PagesAdminPage() {
  const [activeFilter, setActiveFilter] = useState<PageFilter>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [pages, setPages] = useState<PageRow[]>(initialPages);
  const [pendingDelete, setPendingDelete] = useState<PageRow | null>(null);
  const [viewingRecord, setViewingRecord] = useState<PageRow | null>(null);
  const [editingRecord, setEditingRecord] = useState<PageRow | null>(null);
  const [editForm, setEditForm] = useState<EditablePage | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [processing, setProcessing] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2200);
  };

  const counts = useMemo(() => {
    const byStatus = pages.reduce(
      (acc, item) => {
        acc[item.status] += 1;
        return acc;
      },
      { Public: 0, Private: 0, Draft: 0, Trash: 0 },
    );

    return {
      All: pages.length,
      Public: byStatus.Public,
      Private: byStatus.Private,
      Draft: byStatus.Draft,
      Trash: byStatus.Trash,
    };
  }, [pages]);

  const filteredPages = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return pages.filter((item) => {
      const matchesFilter = activeFilter === "All" || item.status === activeFilter;
      const matchesSearch = q.length === 0 || [item.title, item.slug, item.status, item.date].some((value) => value.toLowerCase().includes(q));
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchTerm, pages]);

  const openEditPopup = (record: PageRow) => {
    setEditingRecord(record);
    setEditForm({
      title: record.title,
      slug: record.slug,
      status: record.status,
      date: record.date,
    });
  };

  const handleEditUpdate = () => {
    if (!editingRecord || !editForm) return;
    setPages((prev) => prev.map((item) => (item.id === editingRecord.id ? { ...item, ...editForm } : item)));
    setEditingRecord(null);
    setEditForm(null);
    showToast("Page updated successfully.");
  };

  const handleDeleteAction = () => {
    if (!pendingDelete) return;
    setProcessing(pendingDelete.status === "Trash" ? "Deleting page..." : "Moving page to trash...");
    window.setTimeout(() => {
      if (pendingDelete.status === "Trash") {
        setPages((prev) => prev.filter((item) => item.id !== pendingDelete.id));
        showToast("Trash page permanently deleted.");
      } else {
        setPages((prev) => prev.map((item) => (item.id === pendingDelete.id ? { ...item, status: "Trash" } : item)));
        showToast("Page moved to Trash.");
      }
      setPendingDelete(null);
      setProcessing(null);
    }, 650);
  };

  return (
    <section className="space-y-8">
      {toast && <div className="pointer-events-none fixed right-5 top-5 z-[90] w-full max-w-sm"><div className="admin-toast relative flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-700 shadow-2xl"><FaCheckCircle className="text-emerald-500" />{toast}</div></div>}
      {processing && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-white/70 p-4 backdrop-blur-sm"><div className="admin-processing-card flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-4 text-sm font-semibold text-gray-800 shadow-2xl"><FaSpinner className="animate-spin text-orange-500" />{processing}</div></div>}

      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-5">
        {pageSummaryCards.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.label}
              onClick={() => setActiveFilter(item.label)}
              className="group min-w-[220px] cursor-pointer flex-none rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl sm:min-w-0 sm:flex-auto sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className={`text-sm font-medium ${item.colorClass} group-hover:text-orange-500`}>{item.label}</h2>
                <Icon className={`text-lg ${item.colorClass} transition-transform duration-300 group-hover:scale-110 group-hover:text-orange-500`} />
              </div>
              <p className={`text-2xl font-bold ${item.colorClass}`}>{counts[item.label]}</p>
            </article>
          );
        })}
      </div>

      <div className="min-h-72 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:gap-3 sm:overflow-visible sm:px-0">
            <button onClick={() => {
              setRefreshing(true);
              setPages(initialPages);
              setActiveFilter("All");
              setSearchTerm("");
              setPendingDelete(null);
              setViewingRecord(null);
              setEditingRecord(null);
              setEditForm(null);
              window.setTimeout(() => {
                setRefreshing(false);
                showToast("Page list refreshed.");
              }, 550);
            }} disabled={refreshing} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-blue-500 text-blue-500 transition-colors duration-300 hover:bg-blue-500 hover:text-white disabled:cursor-wait disabled:opacity-70" title="Refresh data">
              <FaSyncAlt className={refreshing ? "animate-spin" : ""} />
            </button>
            {pageSummaryCards.map((card) => {
              const isActive = activeFilter === card.label;
              return (
                <button
                  key={card.label}
                  onClick={() => setActiveFilter(card.label)}
                  className={`h-8 cursor-pointer rounded border px-4 font-semibold transition-colors duration-300 ${isActive ? `${card.borderClass} ${card.activeBgClass} text-white` : `${card.borderClass} ${card.colorClass} ${card.hoverClass} hover:text-white`}`}
                >
                  {card.label}
                </button>
              );
            })}
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-end lg:w-auto">
            <Link
              href="/dashboard/admin/pages/create"
              className="inline-flex h-9 items-center justify-center gap-2 rounded border border-orange-500 bg-orange-500 px-4 text-sm font-semibold text-white transition-colors duration-300 hover:bg-orange-600"
            >
              <FaPlus /> Create Page
            </Link>
            <div className="flex w-full items-center sm:w-auto">
              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search..."
                className="h-9 w-full min-w-0 rounded-l border border-gray-300 px-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-orange-400 sm:px-4 lg:w-96"
              />
              <button className="flex h-9 w-10 cursor-pointer items-center justify-center rounded-r bg-gray-900 text-white transition-colors duration-300 hover:bg-gray-700" title="Search">
                <FaSearch />
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[760px] w-full border-collapse text-xs">
            <thead>
              <tr className="bg-orange-100 text-left text-slate-800">
                <th className="border border-slate-300 px-4 py-3 text-center">Serial No</th>
                <th className="border border-slate-300 px-4 py-3">Title</th>
                <th className="border border-slate-300 px-4 py-3">Slug</th>
                <th className="border border-slate-300 px-4 py-3">Status</th>
                <th className="border border-slate-300 px-4 py-3">Date</th>
                <th className="border border-slate-300 px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPages.length > 0 ? filteredPages.map((page, idx) => (
                <tr key={page.id} className="transition-colors duration-150 hover:bg-slate-50">
                  <td className="border border-slate-300 px-4 py-3 text-center font-medium text-gray-600">{String(idx + 1).padStart(2, "0")}</td>
                  <td className="border border-slate-300 px-4 py-3 font-medium text-gray-800">{page.title}</td>
                  <td className="border border-slate-300 px-4 py-3 text-gray-600">{page.slug}</td>
                  <td className="border border-slate-300 px-4 py-3">
                    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusPillClassMap[page.status]}`}>
                      {page.status}
                    </span>
                  </td>
                  <td className="border border-slate-300 px-4 py-3 text-gray-600">{page.date}</td>
                  <td className="border border-slate-300 px-4 py-3">
                    <div className="flex items-center justify-center gap-4 text-base">
                      <button onClick={() => setViewingRecord(page)} className="cursor-pointer text-emerald-600 transition-colors hover:text-emerald-800" title="Read page">
                        <FaEye />
                      </button>
                      <button onClick={() => openEditPopup(page)} className="cursor-pointer text-blue-600 transition-colors hover:text-blue-800" title="Edit page">
                        <FaRegEdit />
                      </button>
                      <button onClick={() => setPendingDelete(page)} className="cursor-pointer text-rose-600 transition-colors hover:text-rose-800" title="Delete page">
                        <FaRegTrashAlt />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="border border-slate-300 px-4 py-10 text-center text-sm text-slate-500">No pages found for the selected filter/search.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pendingDelete && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setPendingDelete(null)} />
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setPendingDelete(null)} className="absolute right-3 top-3 cursor-pointer text-gray-400 hover:text-gray-600"><FaTimes /></button>
            <h3 className="text-lg font-semibold text-gray-900">{pendingDelete.status === "Trash" ? "Permanently delete page?" : "Move this page to Trash?"}</h3>
            <p className="mt-2 text-sm text-gray-600">{pendingDelete.status === "Trash" ? "This trash page will be permanently removed from the list." : "This page will be moved to Trash. You can restore later when API is added."}</p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button onClick={() => setPendingDelete(null)} className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">Cancel</button>
              <button onClick={handleDeleteAction} className="cursor-pointer rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700">Delete</button>
            </div>
          </div>
        </div>
      )}

      {viewingRecord && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={() => setViewingRecord(null)} />
          <div className="relative w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setViewingRecord(null)} className="absolute right-3 top-3 cursor-pointer text-gray-400 hover:text-gray-600"><FaTimes /></button>
            <h3 className="text-xl font-semibold text-gray-900">Page Details</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-gray-700 sm:grid-cols-2">
              <p><span className="font-semibold">Title:</span> {viewingRecord.title}</p>
              <p><span className="font-semibold">Slug:</span> {viewingRecord.slug}</p>
              <p><span className="font-semibold">Date:</span> {viewingRecord.date}</p>
              <p><span className="font-semibold">Status:</span> <span className={`ml-2 inline-flex rounded-full border px-2 py-0.5 text-xs ${statusPillClassMap[viewingRecord.status]}`}>{viewingRecord.status}</span></p>
            </div>
          </div>
        </div>
      )}

      {editingRecord && editForm && (
        <div className="fixed inset-0 z-[86] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={() => { setEditingRecord(null); setEditForm(null); }} />
          <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => { setEditingRecord(null); setEditForm(null); }} className="absolute right-3 top-3 cursor-pointer text-gray-400 hover:text-gray-600"><FaTimes /></button>
            <h3 className="text-xl font-semibold text-gray-900">Edit Page Record</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input value={editForm.title} onChange={(event) => setEditForm({ ...editForm, title: event.target.value })} className="h-10 rounded border border-gray-300 px-3 text-sm" placeholder="Page title" />
              <input value={editForm.slug} onChange={(event) => setEditForm({ ...editForm, slug: event.target.value })} className="h-10 rounded border border-gray-300 px-3 text-sm" placeholder="Slug" />
              <input value={editForm.date} onChange={(event) => setEditForm({ ...editForm, date: event.target.value })} className="h-10 rounded border border-gray-300 px-3 text-sm" placeholder="Date (e.g. 12 May 2026)" />
              <select value={editForm.status} onChange={(event) => setEditForm({ ...editForm, status: event.target.value as PageStatus })} className="h-10 rounded border border-gray-300 px-3 text-sm">
                <option value="Public">Public</option>
                <option value="Private">Private</option>
                <option value="Draft">Draft</option>
                <option value="Trash">Trash</option>
              </select>
            </div>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button onClick={() => { setEditingRecord(null); setEditForm(null); }} className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">Cancel</button>
              <button onClick={handleEditUpdate} className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Save changes</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
