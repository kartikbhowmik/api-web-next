"use client";

import { useMemo, useState } from "react";
import {
  FaEllipsisH,
  FaEye,
  FaRegEdit,
  FaRegTrashAlt,
  FaSearch,
  FaSync,
  FaTrash,
} from "react-icons/fa";

type CommentStatus = "Submitted" | "Acceptted" | "Rejected" | "Trash";
type CommentFilter = "All" | CommentStatus;
type CommentOnType = "blog" | "class" | "Comment";
type SourceType = "blog" | "class" | "comment";
type ModalType = "view" | "edit" | "trash" | "delete";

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

const PAGE_SIZE = 10;
const BASE_DATE = new Date("2026-05-26T00:00:00.000Z");

const FILTERS: CommentFilter[] = ["All", "Submitted", "Acceptted", "Rejected", "Trash"];

const filterStyles: Record<CommentFilter, { base: string; active: string }> = {
  All: { base: "border-slate-300 text-slate-700 hover:bg-slate-700 hover:text-white", active: "border-slate-700 bg-slate-700 text-white" },
  Submitted: { base: "border-indigo-300 text-indigo-700 hover:bg-indigo-600 hover:text-white", active: "border-indigo-600 bg-indigo-600 text-white" },
  Acceptted: { base: "border-emerald-300 text-emerald-700 hover:bg-emerald-600 hover:text-white", active: "border-emerald-600 bg-emerald-600 text-white" },
  Rejected: { base: "border-amber-300 text-amber-700 hover:bg-amber-500 hover:text-white", active: "border-amber-500 bg-amber-500 text-white" },
  Trash: { base: "border-rose-300 text-rose-700 hover:bg-rose-600 hover:text-white", active: "border-rose-600 bg-rose-600 text-white" },
};

const statusPillStyles: Record<CommentStatus, string> = {
  Submitted: "bg-indigo-100 text-indigo-700 border-indigo-200",
  Acceptted: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Rejected: "bg-amber-100 text-amber-700 border-amber-200",
  Trash: "bg-rose-100 text-rose-700 border-rose-200",
};

const initialComments: CommentRow[] = Array.from({ length: 30 }, (_, idx) => {
  const statusCycle: CommentStatus[] = ["Submitted", "Acceptted", "Rejected", "Trash"];
  const onCycle: CommentOnType[] = ["blog", "class", "Comment"];
  const sourceCycle: SourceType[] = ["blog", "class", "comment"];
  const sourceType = sourceCycle[idx % sourceCycle.length];

  return {
    id: `c${idx + 1}`,
    comment: `This is sample moderation comment #${idx + 1} for scalable API integration and future audit logs with detailed context for admins.`,
    username: `user_${String(idx + 1).padStart(2, "0")}`,
    commentOn: onCycle[idx % onCycle.length],
    sourceType,
    sourceLabel: sourceType === "comment" ? `comment-${String(idx + 101).padStart(4, "0")}` : `${sourceType}-post-${String(idx + 1).padStart(3, "0")}`,
    status: statusCycle[idx % statusCycle.length],
    totalLikes: (idx + 2) * 3,
    totalReplies: (idx % 6) + 1,
    createdAt: new Date(BASE_DATE.getTime() - idx * 86400000).toISOString(),
  };
});

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(new Date(iso))
    .replace(/ /g, " ")
    .toLowerCase();

const truncateWords = (text: string, limit: number) => {
  const words = text.trim().split(/\s+/);
  return words.length > limit ? `${words.slice(0, limit).join(" ")}...` : text;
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

  const filteredComments = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return comments.filter((item) => {
      const matchesFilter = activeFilter === "All" || item.status === activeFilter;
      const matchesSearch =
        q.length === 0 ||
        [
          item.comment,
          item.username,
          item.commentOn,
          item.sourceLabel,
          item.status,
          String(item.totalLikes),
          String(item.totalReplies),
          formatDate(item.createdAt),
        ]
          .join(" ")
          .toLowerCase()
          .includes(q);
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

  return (
    <section className="space-y-8" onClick={() => openMenuId && setOpenMenuId(null)}>
      <div className="min-h-72 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1">
            <button onClick={() => { setActiveFilter("All"); setSearchTerm(""); setPage(1); }} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-blue-500 text-blue-500 transition-colors hover:bg-blue-500 hover:text-white" title="Refresh filters"><FaSync /></button>
            {FILTERS.map((pill) => (
              <button key={pill} onClick={() => { setActiveFilter(pill); setPage(1); }} className={`h-8 cursor-pointer rounded border px-4 text-sm font-semibold transition-colors ${activeFilter === pill ? filterStyles[pill].active : filterStyles[pill].base}`}>
                {pill}
              </button>
            ))}
          </div>
          <div className="flex w-full items-center lg:w-auto">
            <input type="text" value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }} placeholder="Search..." className="h-9 w-full rounded-l border border-gray-300 px-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-orange-400 lg:w-96" />
            <button className="flex h-9 w-10 cursor-pointer items-center justify-center rounded-r bg-gray-900 text-white transition-colors hover:bg-gray-700" title="Search"><FaSearch /></button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] border-collapse text-sm">
            <thead>
              <tr className="bg-orange-100 text-left text-slate-800">
                <th className="border border-slate-300 px-4 py-3 text-center">Serial No</th><th className="border border-slate-300 px-4 py-3">Comment</th><th className="border border-slate-300 px-4 py-3">Total Likes</th><th className="border border-slate-300 px-4 py-3">Total Replied</th><th className="border border-slate-300 px-4 py-3">Username</th><th className="border border-slate-300 px-4 py-3">Comment on</th><th className="border border-slate-300 px-4 py-3">Source</th><th className="border border-slate-300 px-4 py-3">Date</th><th className="border border-slate-300 px-4 py-3">Status</th><th className="border border-slate-300 px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((item, idx) => {
                const menuOpen = openMenuId === item.id;
                return (
                  <tr key={item.id} className="transition-colors hover:bg-slate-50">
                    <td className="border border-slate-300 px-4 py-3 text-center">{String(startIdx + idx + 1).padStart(2, "0")}</td><td className="border border-slate-300 px-4 py-3" title={item.comment}>{truncateWords(item.comment, 8)}</td><td className="border border-slate-300 px-4 py-3">{item.totalLikes}</td><td className="border border-slate-300 px-4 py-3">{item.totalReplies}</td><td className="border border-slate-300 px-4 py-3">{item.username}</td><td className="border border-slate-300 px-4 py-3">{item.commentOn}</td><td className="border border-slate-300 px-4 py-3">{item.sourceLabel}</td><td className="border border-slate-300 px-4 py-3">{formatDate(item.createdAt)}</td><td className="border border-slate-300 px-4 py-3"><span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusPillStyles[item.status]}`}>{item.status}</span></td><td className="relative border border-slate-300 px-4 py-3 text-center"><button onClick={(e) => { e.stopPropagation(); setOpenMenuId((prev) => (prev === item.id ? null : item.id)); }} className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100" title="More"><FaEllipsisH /></button><div className={`absolute right-4 top-12 z-30 w-40 origin-top-right rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-xl transition-all ${menuOpen ? "visible scale-100 opacity-100" : "pointer-events-none invisible scale-95 opacity-0"}`} onClick={(e) => e.stopPropagation()}><button onClick={() => openModal("view", item)} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><FaEye className="text-emerald-600" /> view</button><button onClick={() => openModal("edit", item)} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><FaRegEdit className="text-blue-600" /> edite</button>{item.status !== "Trash" ? <button onClick={() => openModal("trash", item)} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-700 hover:bg-rose-50"><FaRegTrashAlt /> trash</button> : <button onClick={() => openModal("delete", item)} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-700 hover:bg-rose-50"><FaTrash /> delete</button>}</div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {activeModal && selectedComment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={closeModal}>
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {activeModal === "view" && (
              <div className="space-y-3"><h3 className="text-xl font-semibold">Comment details</h3><p><b>Comment:</b> {selectedComment.comment}</p><p><b>User:</b> {selectedComment.username}</p><p><b>Item type:</b> {selectedComment.sourceType}</p><p><b>Likes:</b> {selectedComment.totalLikes} | <b>Replies:</b> {selectedComment.totalReplies}</p><p><b>Status:</b> {selectedComment.status}</p><p><b>Date:</b> {formatDate(selectedComment.createdAt)}</p><div className="pt-2 text-right"><button onClick={closeModal} className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-white">Close</button></div></div>
            )}
            {(activeModal === "trash" || activeModal === "delete") && (
              <div className="space-y-4"><h3 className="text-xl font-semibold">{activeModal === "trash" ? "Move to trash" : "Delete comment"}</h3><p className="text-slate-600">{activeModal === "trash" ? "Are you sure you want to make this comment as trash category?" : "Are you sure you want to delete this comment permanently?"}</p><div className="flex justify-end gap-2"><button onClick={closeModal} className="cursor-pointer rounded-lg border px-4 py-2">Cancel</button><button onClick={activeModal === "trash" ? markAsTrash : deleteComment} className="cursor-pointer rounded-lg bg-rose-600 px-4 py-2 text-white">Confirm</button></div></div>
            )}
            {activeModal === "edit" && <EditModal comment={selectedComment} onCancel={closeModal} onSave={(next) => { setComments((prev) => prev.map((i) => (i.id === next.id ? next : i))); closeModal(); }} />}
          </div>
        </div>
      )}
    </section>
  );
}

function EditModal({ comment, onSave, onCancel }: { comment: CommentRow; onSave: (next: CommentRow) => void; onCancel: () => void }) {
  const [draft, setDraft] = useState<CommentRow>(comment);

  return (
    <div className="space-y-3"><h3 className="text-xl font-semibold">Edit comment</h3><textarea value={draft.comment} onChange={(e) => setDraft({ ...draft, comment: e.target.value })} className="min-h-28 w-full rounded border p-3" /><div className="grid grid-cols-2 gap-3"><input value={draft.username} onChange={(e) => setDraft({ ...draft, username: e.target.value })} className="rounded border p-2" /><select value={draft.sourceType} onChange={(e) => setDraft({ ...draft, sourceType: e.target.value as SourceType })} className="rounded border p-2"><option value="blog">blog</option><option value="class">class</option><option value="comment">comment</option></select><select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as CommentStatus })} className="rounded border p-2"><option>Submitted</option><option>Acceptted</option><option>Rejected</option><option>Trash</option></select><input type="number" value={draft.totalLikes} onChange={(e) => setDraft({ ...draft, totalLikes: Number(e.target.value) })} className="rounded border p-2" /></div><div className="flex justify-end gap-2"><button onClick={onCancel} className="cursor-pointer rounded-lg border px-4 py-2">Cancel</button><button onClick={() => onSave(draft)} className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-white">Save</button></div></div>
  );
}
