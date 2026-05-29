"use client";

import { useMemo, useState } from "react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCheckCircle,
  FaEnvelope,
  FaExclamationCircle,
  FaEye,
  FaRegEdit,
  FaRegTrashAlt,
  FaReply,
  FaSearch,
  FaSync,
  FaTimes,
} from "react-icons/fa";
import { MdMarkEmailUnread } from "react-icons/md";

type MessageStatus = "New" | "Replied" | "Spam" | "Trash";
type MessageFilter = "All" | MessageStatus;

type MessageCard = {
  label: MessageFilter;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  borderClass: string;
  hoverClass: string;
  activeBgClass: string;
};

type MessageRow = {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  status: MessageStatus;
  date: string;
};

type EditableMessage = Omit<MessageRow, "id">;

const cards: MessageCard[] = [
  { label: "All", icon: FaEnvelope, colorClass: "text-blue-500", borderClass: "border-blue-500", hoverClass: "hover:bg-blue-500", activeBgClass: "bg-blue-500" },
  { label: "New", icon: MdMarkEmailUnread, colorClass: "text-purple-500", borderClass: "border-purple-500", hoverClass: "hover:bg-purple-500", activeBgClass: "bg-purple-500" },
  { label: "Replied", icon: FaReply, colorClass: "text-emerald-500", borderClass: "border-emerald-500", hoverClass: "hover:bg-emerald-500", activeBgClass: "bg-emerald-500" },
  { label: "Spam", icon: FaExclamationCircle, colorClass: "text-amber-500", borderClass: "border-amber-500", hoverClass: "hover:bg-amber-500", activeBgClass: "bg-amber-500" },
  { label: "Trash", icon: FaRegTrashAlt, colorClass: "text-rose-500", borderClass: "border-rose-500", hoverClass: "hover:bg-rose-500", activeBgClass: "bg-rose-500" },
];

const initialMessages: MessageRow[] = [
  { id: "m1", fullName: "Kartik Bhowmik", email: "kartikbhowmik158@gmail.com", subject: "Feedback", status: "New", date: "01 Apr 2026" },
  { id: "m2", fullName: "Rohit Sharma", email: "rohitsharma@gmail.com", subject: "Feedback", status: "Replied", date: "03 Apr 2026" },
  { id: "m3", fullName: "Hitesh Choudhary", email: "hiteshchoudhary@gmail.com", subject: "Support Request", status: "Spam", date: "05 Apr 2026" },
  { id: "m4", fullName: "Piyush Garg", email: "piyushgarg@gmail.com", subject: "Payment Failure", status: "Trash", date: "08 Apr 2026" },
  { id: "m5", fullName: "Ananya Sen", email: "ananyasen@example.com", subject: "Course Inquiry", status: "New", date: "10 Apr 2026" },
  { id: "m6", fullName: "Vikram Malhotra", email: "vikram.m@gmail.com", subject: "Refund Status", status: "Replied", date: "12 Apr 2026" },
  { id: "m7", fullName: "Sarah Jenkins", email: "sarah.j@outlook.com", subject: "Promo Offers", status: "Spam", date: "15 Apr 2026" },
  { id: "m8", fullName: "Kabir Das", email: "kabirdas@gmail.com", subject: "Certificate Mistake", status: "New", date: "18 Apr 2026" },
  { id: "m9", fullName: "Meera Patel", email: "meera.patel@yahoo.com", subject: "Corporate Portal", status: "Replied", date: "21 Apr 2026" },
  { id: "m10", fullName: "David Miller", email: "davidm@example.com", subject: "Broken Link", status: "Trash", date: "25 Apr 2026" },
];

const statusPillStyles: Record<MessageStatus, string> = {
  New: "bg-purple-100 text-purple-700 border-purple-200",
  Replied: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Spam: "bg-amber-100 text-amber-700 border-amber-200",
  Trash: "bg-rose-100 text-rose-700 border-rose-200",
};

export default function MessagesAdminPage() {
  const [activeFilter, setActiveFilter] = useState<MessageFilter>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [messages, setMessages] = useState<MessageRow[]>(initialMessages);
  const [pendingDelete, setPendingDelete] = useState<MessageRow | null>(null);
  const [viewingRecord, setViewingRecord] = useState<MessageRow | null>(null);
  const [editingRecord, setEditingRecord] = useState<MessageRow | null>(null);
  const [editForm, setEditForm] = useState<EditableMessage | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [processing, setProcessing] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2200);
  };

  const counts = useMemo(() => {
    const byStatus = messages.reduce(
      (acc, item) => {
        acc[item.status] += 1;
        return acc;
      },
      { New: 0, Replied: 0, Spam: 0, Trash: 0 },
    );

    return {
      All: messages.length,
      New: byStatus.New,
      Replied: byStatus.Replied,
      Spam: byStatus.Spam,
      Trash: byStatus.Trash,
    };
  }, [messages]);

  const filteredMessages = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return messages.filter((item) => {
      const matchesFilter = activeFilter === "All" || item.status === activeFilter;
      const matchesSearch = q.length === 0 || [item.fullName, item.email, item.subject, item.status, item.date].some((v) => v.toLowerCase().includes(q));
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchTerm, messages]);

  const refresh = () => {
    setRefreshing(true);
    setActiveFilter("All");
    setSearchTerm("");
    window.setTimeout(() => {
      setRefreshing(false);
      showToast("Messages refreshed successfully.");
    }, 550);
  };

  const handleDeleteAction = () => {
    if (!pendingDelete) return;
    setProcessing(pendingDelete.status === "Trash" ? "Deleting message..." : "Moving message to trash...");
    window.setTimeout(() => {
      if (pendingDelete.status === "Trash") {
        setMessages((prev) => prev.filter((item) => item.id !== pendingDelete.id));
        showToast("Trash record permanently deleted.");
      } else {
        setMessages((prev) => prev.map((item) => (item.id === pendingDelete.id ? { ...item, status: "Trash" } : item)));
        showToast("Record moved to Trash.");
      }
      setPendingDelete(null);
      setProcessing(null);
    }, 650);
  };

  const openEditPopup = (record: MessageRow) => {
    setEditingRecord(record);
    setEditForm({
      fullName: record.fullName,
      email: record.email,
      subject: record.subject,
      status: record.status,
      date: record.date,
    });
  };

  const handleEditUpdate = () => {
    if (!editingRecord || !editForm) return;

    setMessages((prev) =>
      prev.map((item) => (item.id === editingRecord.id ? { ...item, ...editForm } : item)),
    );
    setEditingRecord(null);
    setEditForm(null);
    showToast("Record updated successfully.");
  };

  return (
    <section className="space-y-8">
      {toast && <div className="pointer-events-none fixed right-5 top-5 z-[90] w-full max-w-sm"><div className="admin-toast relative flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-700 shadow-2xl"><FaCheckCircle className="text-emerald-500" />{toast}</div></div>}
      {processing && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-white/70 p-4 backdrop-blur-sm"><div className="admin-processing-card flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-4 text-sm font-semibold text-gray-800 shadow-2xl"><FaSync className="animate-spin text-blue-600" />{processing}</div></div>}

      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((item) => {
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

      <div className="mt-8 min-h-72 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:gap-3 sm:overflow-visible sm:px-0">
            <button onClick={refresh} disabled={refreshing} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-blue-500 text-blue-500 transition-colors duration-300 hover:bg-blue-500 hover:text-white disabled:cursor-wait disabled:opacity-70" title="Refresh"><FaSync className={refreshing ? "animate-spin" : ""} /></button>
            {cards.map((card) => {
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

          <div className="flex w-full items-center lg:w-auto">
            <input type="text" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search..." className="h-9 w-full min-w-0 rounded-l border border-gray-300 px-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-orange-400 sm:px-4 lg:w-96" />
            <button className="flex h-9 w-10 cursor-pointer items-center justify-center rounded-r bg-gray-900 text-white transition-colors duration-300 hover:bg-gray-700" title="Search"><FaSearch /></button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-xs">
            <thead><tr className="bg-orange-100 text-left text-slate-800"><th className="border border-slate-300 px-4 py-3 text-center">Serial No.</th><th className="border border-slate-300 px-4 py-3">Full Name</th><th className="border border-slate-300 px-4 py-3">Email</th><th className="border border-slate-300 px-4 py-3">Subject</th><th className="border border-slate-300 px-4 py-3">Status</th><th className="border border-slate-300 px-4 py-3">Date</th><th className="border border-slate-300 px-4 py-3 text-center">Actions</th></tr></thead>
            <tbody>
              {filteredMessages.map((item, idx) => (
                <tr key={item.id} className="transition-colors duration-150 hover:bg-slate-50">
                  <td className="border border-slate-300 px-4 py-3 text-center font-medium text-gray-600">{String(idx + 1).padStart(2, "0")}</td>
                  <td className="border border-slate-300 px-4 py-3 font-medium text-gray-800">{item.fullName}</td><td className="border border-slate-300 px-4 py-3 text-gray-600">{item.email}</td><td className="border border-slate-300 px-4 py-3 text-gray-700">{item.subject}</td>
                  <td className="border border-slate-300 px-4 py-3"><span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusPillStyles[item.status]}`}>{item.status}</span></td>
                  <td className="border border-slate-300 px-4 py-3 text-gray-600">{item.date}</td>
                  <td className="border border-slate-300 px-4 py-3"><div className="flex items-center justify-center gap-4 text-base"><button onClick={() => setViewingRecord(item)} className="cursor-pointer text-emerald-600 transition-colors hover:text-emerald-800" title="Read message"><FaEye /></button><button onClick={() => openEditPopup(item)} className="cursor-pointer text-blue-600 transition-colors hover:text-blue-800" title="Edit message"><FaRegEdit /></button><button onClick={() => setPendingDelete(item)} className="cursor-pointer text-rose-600 transition-colors hover:text-rose-800" title="Delete message"><FaRegTrashAlt /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap flex-col gap-3 pt-4 text-sm sm:flex-row sm:items-center sm:justify-between"><span className="text-xs text-slate-600 sm:text-sm">Showing <b>10</b> recoards <b>(01-10)</b> out-of <b>96</b>.</span><div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:justify-center sm:gap-3 sm:overflow-visible sm:px-0 text-sm"><button className="flex h-8 w-8 cursor-pointer flex-none items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors duration-300 hover:bg-orange-500 hover:text-white"><FaArrowLeft /></button>{Array.from({ length: 10 }, (_, idx) => idx + 1).map((pageNo) => (<button key={pageNo} className={`flex h-8 w-8 cursor-pointer flex-none items-center justify-center rounded border border-orange-400 font-semibold transition-colors duration-300 ${pageNo === 1 ? "bg-orange-500 text-white" : "bg-white text-orange-500 hover:bg-orange-500 hover:text-white"}`}>{pageNo}</button>))}<button className="flex h-8 w-8 cursor-pointer flex-none items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors duration-300 hover:bg-orange-500 hover:text-white"><FaArrowRight /></button></div></div>
      </div>

      {pendingDelete && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setPendingDelete(null)} />
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setPendingDelete(null)} className="absolute right-3 top-3 cursor-pointer text-gray-400 hover:text-gray-600"><FaTimes /></button>
            <h3 className="text-lg font-semibold text-gray-900">{pendingDelete.status === "Trash" ? "Permanently delete record?" : "Move this record to Trash?"}</h3>
            <p className="mt-2 text-sm text-gray-600">{pendingDelete.status === "Trash" ? "This trash record will be permanently removed from the list." : "This record will be moved to Trash. You can restore later when API is added."}</p>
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
            <h3 className="text-xl font-semibold text-gray-900">Message Details</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-gray-700 sm:grid-cols-2">
              <p><span className="font-semibold">Name:</span> {viewingRecord.fullName}</p>
              <p><span className="font-semibold">Email:</span> {viewingRecord.email}</p>
              <p><span className="font-semibold">Subject:</span> {viewingRecord.subject}</p>
              <p><span className="font-semibold">Date:</span> {viewingRecord.date}</p>
              <p className="sm:col-span-2"><span className="font-semibold">Status:</span> <span className={`ml-2 inline-flex rounded-full border px-2 py-0.5 text-xs ${statusPillStyles[viewingRecord.status]}`}>{viewingRecord.status}</span></p>
            </div>
          </div>
        </div>
      )}

      {editingRecord && editForm && (
        <div className="fixed inset-0 z-[86] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={() => { setEditingRecord(null); setEditForm(null); }} />
          <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => { setEditingRecord(null); setEditForm(null); }} className="absolute right-3 top-3 cursor-pointer text-gray-400 hover:text-gray-600"><FaTimes /></button>
            <h3 className="text-xl font-semibold text-gray-900">Edit Message Record</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input value={editForm.fullName} onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })} className="h-10 rounded border border-gray-300 px-3 text-sm" placeholder="Full name" />
              <input value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} className="h-10 rounded border border-gray-300 px-3 text-sm" placeholder="Email" />
              <input value={editForm.subject} onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })} className="h-10 rounded border border-gray-300 px-3 text-sm" placeholder="Subject" />
              <input value={editForm.date} onChange={(e) => setEditForm({ ...editForm, date: e.target.value })} className="h-10 rounded border border-gray-300 px-3 text-sm" placeholder="Date (e.g. 01 Apr 2026)" />
              <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value as MessageStatus })} className="h-10 rounded border border-gray-300 px-3 text-sm sm:col-span-2">
                <option value="New">New</option><option value="Replied">Replied</option><option value="Spam">Spam</option><option value="Trash">Trash</option>
              </select>
            </div>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button onClick={() => { setEditingRecord(null); setEditForm(null); }} className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">Cancel</button>
              <button onClick={handleEditUpdate} className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Update</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
