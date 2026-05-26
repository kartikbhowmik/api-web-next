"use client";

import { useMemo, useState } from "react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCheckCircle,
  FaEllipsisH,
  FaEye,
  FaRegEdit,
  FaRegTrashAlt,
  FaSearch,
  FaSync,
  FaTimes,
  FaTrash,
} from "react-icons/fa";
import { MdOutlinePendingActions } from "react-icons/md";

type CommentStatus = "Submitted" | "Acceptted" | "Rejected" | "Trash";
type CommentFilter = "All" | CommentStatus;
type CommentOnType = "blog" | "class" | "Comment";
type SourceType = "blog" | "class" | "comment";
type ModalType = "view" | "edit" | "trash" | "delete";

type CommentCard = {
  label: "Total" | CommentStatus | "Trash";
  filter: CommentFilter;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
};

type CommentRow = {
  id: string;
  comment: string;
  username: string;
  commentOn: CommentOnType;
  sourceType: SourceType;
  sourceLabel: string;
  status: CommentStatus;
  totalLikes: number;
  totalReplies: number;
  createdAt: string;
};

const cards: CommentCard[] = [
  { label: "Total", filter: "All", icon: MdOutlinePendingActions, colorClass: "text-blue-500" },
  { label: "Submitted", filter: "Submitted", icon: MdOutlinePendingActions, colorClass: "text-indigo-500" },
  { label: "Acceptted", filter: "Acceptted", icon: FaCheckCircle, colorClass: "text-emerald-500" },
  { label: "Rejected", filter: "Rejected", icon: FaTimes, colorClass: "text-amber-500" },
  { label: "Trash", filter: "Trash", icon: FaTrash, colorClass: "text-rose-500" },
];

const PAGE_SIZE = 10;

const initialComments: CommentRow[] = Array.from({ length: 30 }, (_, idx) => {
  const id = `c${idx + 1}`;
  const statusCycle: CommentStatus[] = ["Submitted", "Acceptted", "Rejected", "Trash"];
  const onCycle: CommentOnType[] = ["blog", "class", "Comment"];
  const sourceCycle: SourceType[] = ["blog", "class", "comment"];
  const status = statusCycle[idx % statusCycle.length];
  const commentOn = onCycle[idx % onCycle.length];
  const sourceType = sourceCycle[idx % sourceCycle.length];

  return {
    id,
    comment: `This is sample moderation comment #${idx + 1} for scalable API integration and future audit logs with detailed context for admins.`,
    username: `user_${String(idx + 1).padStart(2, "0")}`,
    commentOn,
    sourceType,
    sourceLabel:
      sourceType === "comment"
        ? `comment-${String(idx + 101).padStart(4, "0")}`
        : `${sourceType}-post-${String(idx + 1).padStart(3, "0")}`,
    status,
    totalLikes: (idx + 2) * 3,
    totalReplies: (idx % 6) + 1,
    createdAt: new Date(Date.now() - idx * 86400000).toISOString(),
  };
});

const statusPillStyles: Record<CommentStatus, string> = {
  Submitted: "bg-indigo-100 text-indigo-700 border-indigo-200",
  Acceptted: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Rejected: "bg-amber-100 text-amber-700 border-amber-200",
  Trash: "bg-rose-100 text-rose-700 border-rose-200",
};

const filterPillStyles: Record<CommentFilter, string> = {
  All: "border-slate-300 text-slate-700 hover:bg-slate-700 hover:text-white",
  Submitted: "border-indigo-300 text-indigo-700 hover:bg-indigo-600 hover:text-white",
  Acceptted: "border-emerald-300 text-emerald-700 hover:bg-emerald-600 hover:text-white",
  Rejected: "border-amber-300 text-amber-700 hover:bg-amber-500 hover:text-white",
  Trash: "border-rose-300 text-rose-700 hover:bg-rose-600 hover:text-white",
};

const truncateWords = (text: string, limit: number) => {
  const words = text.trim().split(/\s+/);
  return words.length > limit ? `${words.slice(0, limit).join(" ")}...` : text;
};

export default function CommentsAdminPage() {
  const [activeFilter, setActiveFilter] = useState<CommentFilter>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [comments, setComments] = useState<CommentRow[]>(initialComments);
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType | null>(null);
  const [selectedComment, setSelectedComment] = useState<CommentRow | null>(null);

  const counts = useMemo(() => {
    const byStatus = comments.reduce(
      (acc, item) => {
        acc[item.status] += 1;
        return acc;
      },
      { Submitted: 0, Acceptted: 0, Rejected: 0, Trash: 0 },
    );

    return {
      Total: comments.length,
      Submitted: byStatus.Submitted,
      Acceptted: byStatus.Acceptted,
      Rejected: byStatus.Rejected,
      Trash: byStatus.Trash,
    };
  }, [comments]);

  const filteredComments = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return comments.filter((item) => {
      const matchesFilter = activeFilter === "All" || item.status === activeFilter;
      const matchesSearch =
        q.length === 0 ||
        [item.comment, item.username, item.commentOn, item.sourceLabel, item.status].some((field) =>
          field.toLowerCase().includes(q),
        );
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, comments, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredComments.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const pageRows = filteredComments.slice(startIdx, startIdx + PAGE_SIZE);

  const openModal = (type: ModalType, row: CommentRow) => {
    setOpenMenuId(null);
    setSelectedComment(row);
    setActiveModal(type);
  };

  const closeModal = () => {
    setActiveModal(null);
    setSelectedComment(null);
  };

  const markAsTrash = () => {
    if (!selectedComment) return;
    setComments((prev) => prev.map((item) => (item.id === selectedComment.id ? { ...item, status: "Trash" } : item)));
    closeModal();
  };

  const deleteComment = () => {
    if (!selectedComment) return;
    setComments((prev) => prev.filter((item) => item.id !== selectedComment.id));
    closeModal();
  };

  const updateComment = (next: CommentRow) => {
    setComments((prev) => prev.map((item) => (item.id === next.id ? next : item)));
    closeModal();
  };

  const resetFilters = () => {
    setActiveFilter("All");
    setSearchTerm("");
    setPage(1);
  };

  return (
    <section className="space-y-8" onClick={() => openMenuId && setOpenMenuId(null)}>
      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((item) => {
          const Icon = item.icon;
          const isActive = activeFilter === item.filter;
          const cardCount = counts[item.label];

          return (
            <article
              key={item.label}
              onClick={() => {
                setActiveFilter(item.filter);
                setPage(1);
              }}
              className={`group min-w-[220px] cursor-pointer flex-none rounded-2xl border bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl sm:min-w-0 sm:flex-auto sm:p-5 ${isActive ? "border-orange-300 ring-2 ring-orange-100" : "border-gray-200"}`}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className={`text-sm font-medium ${item.colorClass} group-hover:text-orange-500`}>{item.label}</h2>
                <Icon className={`text-lg ${item.colorClass} transition-transform duration-300 group-hover:scale-110 group-hover:text-orange-500`} />
              </div>
              <p className={`text-2xl font-bold ${item.colorClass}`}>{cardCount}</p>
            </article>
          );
        })}
      </div>
      <div className="min-h-72 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:gap-3 sm:overflow-visible sm:px-0">
            <button onClick={resetFilters} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-blue-500 text-blue-500 transition-colors duration-300 hover:bg-blue-500 hover:text-white" title="Refresh filters"><FaSync /></button>
            {(["All", "Submitted", "Acceptted", "Rejected", "Trash"] as CommentFilter[]).map((pill) => (
              <button key={pill} onClick={() => { setActiveFilter(pill); setPage(1); }} className={`h-8 cursor-pointer rounded border px-4 text-sm font-semibold transition-colors duration-300 ${activeFilter === pill ? `${filterPillStyles[pill].split(" hover")[0]} bg-current text-white` : filterPillStyles[pill]}`}>
                {pill}
              </button>
            ))}
          </div>
          <div className="flex w-full items-center lg:w-auto">
            <input type="text" value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setPage(1); }} placeholder="Search..." className="h-9 w-full min-w-0 rounded-l border border-gray-300 px-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-orange-400 sm:px-4 lg:w-96" />
            <button className="flex h-9 w-10 cursor-pointer items-center justify-center rounded-r bg-gray-900 text-white transition-colors duration-300 hover:bg-gray-700" title="Search"><FaSearch /></button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] border-collapse text-sm">
            <thead><tr className="bg-orange-100 text-left text-slate-800"><th className="border border-slate-300 px-4 py-3 text-center">Serial No</th><th className="border border-slate-300 px-4 py-3">Comment</th><th className="border border-slate-300 px-4 py-3">Total Likes</th><th className="border border-slate-300 px-4 py-3">Total Replied</th><th className="border border-slate-300 px-4 py-3">Username</th><th className="border border-slate-300 px-4 py-3">Comment on</th><th className="border border-slate-300 px-4 py-3">Source</th><th className="border border-slate-300 px-4 py-3">Date</th><th className="border border-slate-300 px-4 py-3">Status</th><th className="border border-slate-300 px-4 py-3 text-center">Actions</th></tr></thead>
            <tbody>{pageRows.map((item, idx) => { const globalSerial = startIdx + idx + 1; const menuOpen = openMenuId === item.id; return <tr key={item.id} className="transition-colors duration-150 hover:bg-slate-50"><td className="border border-slate-300 px-4 py-3 text-center font-medium text-gray-600">{String(globalSerial).padStart(2, "0")}</td><td className="border border-slate-300 px-4 py-3 text-gray-700" title={item.comment}>{truncateWords(item.comment, 8)}</td><td className="border border-slate-300 px-4 py-3">{item.totalLikes}</td><td className="border border-slate-300 px-4 py-3">{item.totalReplies}</td><td className="border border-slate-300 px-4 py-3"><button className="cursor-pointer font-medium text-blue-600 hover:underline">{item.username}</button></td><td className="border border-slate-300 px-4 py-3 text-gray-700">{item.commentOn}</td><td className="border border-slate-300 px-4 py-3"><button className="cursor-pointer text-blue-600 hover:underline">{item.sourceLabel}</button></td><td className="border border-slate-300 px-4 py-3">{new Date(item.createdAt).toLocaleDateString()}</td><td className="border border-slate-300 px-4 py-3"><span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusPillStyles[item.status]}`}>{item.status}</span></td><td className="relative border border-slate-300 px-4 py-3 text-center"><button onClick={(event) => { event.stopPropagation(); setOpenMenuId((prev) => (prev === item.id ? null : item.id)); }} className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800" title="More"><FaEllipsisH /></button><div className={`absolute right-4 top-12 z-30 w-40 origin-top-right rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-xl transition-all duration-200 ${menuOpen ? "visible translate-y-0 scale-100 opacity-100" : "pointer-events-none invisible -translate-y-1 scale-95 opacity-0"}`} onClick={(event) => event.stopPropagation()}><button onClick={() => openModal("view", item)} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"><FaEye className="text-emerald-600" /> view</button><button onClick={() => openModal("edit", item)} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"><FaRegEdit className="text-blue-600" /> edite</button>{item.status !== "Trash" ? <button onClick={() => openModal("trash", item)} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-700 hover:bg-rose-50"><FaRegTrashAlt /> trash</button> : <button onClick={() => openModal("delete", item)} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-700 hover:bg-rose-50"><FaTrash /> delete</button>}</div></td></tr>;})}</tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 pt-4 text-sm sm:flex-row sm:items-center sm:justify-between"><span className="text-xs text-slate-600 sm:text-sm">Showing <b>{pageRows.length}</b> records(<b>{String(startIdx + 1).padStart(2, "0")}-{String(startIdx + pageRows.length).padStart(2, "0")}</b>) out-of <b>{filteredComments.length}</b> records</span><div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:justify-center sm:gap-3 sm:overflow-visible sm:px-0 text-sm"><button disabled={currentPage === 1} onClick={() => setPage((prev) => Math.max(1, prev - 1))} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors duration-300 enabled:hover:bg-orange-500 enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-40"><FaArrowLeft /></button>{Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNo) => (<button key={pageNo} onClick={() => setPage(pageNo)} className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-orange-400 font-semibold transition-colors duration-300 ${pageNo === currentPage ? "bg-orange-500 text-white" : "bg-white text-orange-500 hover:bg-orange-500 hover:text-white"}`}>{pageNo}</button>))}<button disabled={currentPage === totalPages} onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors duration-300 enabled:hover:bg-orange-500 enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-40"><FaArrowRight /></button></div></div>
      </div>

      {activeModal && selectedComment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={closeModal}>
          <div className="w-full max-w-2xl animate-[fadeIn_.25s_ease-out] rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {activeModal === "view" && <div className="space-y-3"><h3 className="text-xl font-semibold">Comment details</h3><p><b>Comment:</b> {selectedComment.comment}</p><p><b>User:</b> {selectedComment.username}</p><p><b>Item type:</b> {selectedComment.sourceType}</p><p><b>Likes:</b> {selectedComment.totalLikes} | <b>Replies:</b> {selectedComment.totalReplies}</p><p><b>Status:</b> {selectedComment.status}</p><p><b>Date:</b> {new Date(selectedComment.createdAt).toLocaleString()}</p><div className="pt-2 text-right"><button onClick={closeModal} className="rounded-lg bg-slate-900 px-4 py-2 text-white">Close</button></div></div>}
            {activeModal === "edit" && <EditModal comment={selectedComment} onCancel={closeModal} onSave={updateComment} />}
            {activeModal === "trash" && <ConfirmModal title="Move to trash" description="Are you sure you want to make this comment as trash category?" onConfirm={markAsTrash} onCancel={closeModal} />}
            {activeModal === "delete" && <ConfirmModal title="Delete comment" description="Are you sure you want to delete this comment permanently?" onConfirm={deleteComment} onCancel={closeModal} />}
          </div>
        </div>
      )}
    </section>
  );
}

function ConfirmModal({ title, description, onConfirm, onCancel }: { title: string; description: string; onConfirm: () => void; onCancel: () => void }) {
  return <div className="space-y-4"><h3 className="text-xl font-semibold">{title}</h3><p className="text-slate-600">{description}</p><div className="flex justify-end gap-2"><button onClick={onCancel} className="rounded-lg border px-4 py-2">Cancel</button><button onClick={onConfirm} className="rounded-lg bg-rose-600 px-4 py-2 text-white">Confirm</button></div></div>;
}

function EditModal({ comment, onSave, onCancel }: { comment: CommentRow; onSave: (next: CommentRow) => void; onCancel: () => void }) {
  const [draft, setDraft] = useState<CommentRow>(comment);
  return <div className="space-y-3"><h3 className="text-xl font-semibold">Edit comment</h3><textarea value={draft.comment} onChange={(e) => setDraft({ ...draft, comment: e.target.value })} className="min-h-28 w-full rounded border p-3" /><div className="grid grid-cols-2 gap-3"><input value={draft.username} onChange={(e) => setDraft({ ...draft, username: e.target.value })} className="rounded border p-2" /><select value={draft.sourceType} onChange={(e) => setDraft({ ...draft, sourceType: e.target.value as SourceType })} className="rounded border p-2"><option value="blog">blog</option><option value="class">class</option><option value="comment">comment</option></select><select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as CommentStatus })} className="rounded border p-2"><option>Submitted</option><option>Acceptted</option><option>Rejected</option><option>Trash</option></select><input type="number" value={draft.totalLikes} onChange={(e) => setDraft({ ...draft, totalLikes: Number(e.target.value) })} className="rounded border p-2" /></div><div className="flex justify-end gap-2"><button onClick={onCancel} className="rounded-lg border px-4 py-2">Cancel</button><button onClick={() => onSave(draft)} className="rounded-lg bg-blue-600 px-4 py-2 text-white">Save</button></div></div>;
}
