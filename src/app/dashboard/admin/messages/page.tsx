"use client";

import { useMemo, useState } from "react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaEnvelope,
  FaExclamationCircle,
  FaEye,
  FaRegEdit,
  FaRegTrashAlt,
  FaReply,
  FaSearch,
  FaSync,
} from "react-icons/fa";
import { MdMarkEmailUnread } from "react-icons/md";

type MessageStatus = "New" | "Replied" | "Spam" | "Trash";
type MessageFilter = "All" | MessageStatus;

type MessageCard = {
  label: MessageFilter;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
};

type MessageRow = {
  serialNo: string;
  fullName: string;
  email: string;
  subject: string;
  status: MessageStatus;
  date: string;
};

const cards: MessageCard[] = [
  { label: "All", value: "96", icon: FaEnvelope, colorClass: "text-blue-500" },
  { label: "New", value: "16", icon: MdMarkEmailUnread, colorClass: "text-purple-500" },
  { label: "Replied", value: "54", icon: FaReply, colorClass: "text-emerald-500" },
  { label: "Spam", value: "05", icon: FaExclamationCircle, colorClass: "text-amber-500" },
  { label: "Trash", value: "21", icon: FaRegTrashAlt, colorClass: "text-red-500" },
];

const messages: MessageRow[] = [
  { serialNo: "01", fullName: "Kartik Bhowmik", email: "kartikbhowmik158@gmail.com", subject: "Feedback", status: "New", date: "2026-05-22" },
  { serialNo: "02", fullName: "Rohit Sharma", email: "rohitsharma@gmail.com", subject: "Feedback", status: "Replied", date: "2026-05-21" },
  { serialNo: "03", fullName: "Hitesh Choudhary", email: "hiteshchoudhary@gmail.com", subject: "Support Request", status: "Spam", date: "2026-05-20" },
  { serialNo: "04", fullName: "Piyush Garg", email: "piyushgarg@gmail.com", subject: "Payment Failure", status: "Trash", date: "2026-05-20" },
  { serialNo: "05", fullName: "Ananya Sen", email: "ananyasen@example.com", subject: "Course Inquiry", status: "New", date: "2026-05-19" },
  { serialNo: "06", fullName: "Vikram Malhotra", email: "vikram.m@gmail.com", subject: "Refund Status", status: "Replied", date: "2026-05-19" },
  { serialNo: "07", fullName: "Sarah Jenkins", email: "sarah.j@outlook.com", subject: "Promo Offers", status: "Spam", date: "2026-05-18" },
  { serialNo: "08", fullName: "Kabir Das", email: "kabirdas@gmail.com", subject: "Certificate Mistake", status: "New", date: "2026-05-18" },
  { serialNo: "09", fullName: "Meera Patel", email: "meera.patel@yahoo.com", subject: "Corporate Portal", status: "Replied", date: "2026-05-17" },
  { serialNo: "10", fullName: "David Miller", email: "davidm@example.com", subject: "Broken Link", status: "Trash", date: "2026-05-16" },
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

  const filteredMessages = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return messages.filter((item) => {
      const matchesFilter = activeFilter === "All" ? true : item.status === activeFilter;
      const matchesSearch =
        q.length === 0
          ? true
          : [item.fullName, item.email, item.subject, item.status, item.date].some((v) =>
              v.toLowerCase().includes(q),
            );

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchTerm]);

  return (
    <section className="space-y-8">
      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.label} className="group min-w-[220px] flex-none rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl sm:min-w-0 sm:flex-auto sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className={`text-sm font-medium ${item.colorClass} group-hover:text-orange-500`}>{item.label}</h2>
                <Icon className={`text-lg ${item.colorClass} transition-transform duration-300 group-hover:scale-110 group-hover:text-orange-500`} />
              </div>
              <p className={`text-2xl font-bold ${item.colorClass} transition-colors duration-300 group-hover:text-orange-500`}>{item.value}</p>
            </article>
          );
        })}
      </div>

      <div className="mt-8 min-h-72 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:gap-3 sm:overflow-visible sm:px-0">
            {cards.map((card) => {
              const isActive = activeFilter === card.label;
              return (
                <button
                  key={card.label}
                  onClick={() => setActiveFilter(card.label)}
                  className={`h-8 rounded border px-4 font-semibold transition-colors duration-300 ${
                    isActive
                      ? "border-blue-500 bg-blue-500 text-white"
                      : "border-slate-300 text-slate-600 hover:border-blue-500 hover:text-blue-600"
                  }`}
                >
                  {card.label}
                </button>
              );
            })}
            <button
              onClick={() => {
                setActiveFilter("All");
                setSearchTerm("");
              }}
              className="flex h-8 w-8 items-center justify-center rounded border border-blue-500 text-blue-500 transition-colors duration-300 hover:bg-blue-500 hover:text-white"
              title="Reset filters"
            >
              <FaSync />
            </button>
          </div>

          <div className="flex w-full items-center lg:w-auto">
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by name, email, subject, status or date..."
              className="h-9 w-full min-w-0 rounded-l border border-gray-300 px-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-orange-400 sm:px-4 lg:w-96"
            />
            <button className="flex h-9 w-10 items-center justify-center rounded-r bg-gray-900 text-white transition-colors duration-300 hover:bg-gray-700" title="Search">
              <FaSearch />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-sm">
            <thead>
              <tr className="bg-orange-100 text-left text-slate-800">
                <th className="border border-slate-300 px-4 py-3 text-center">Serial No.</th>
                <th className="border border-slate-300 px-4 py-3">Full Name</th>
                <th className="border border-slate-300 px-4 py-3">Email</th>
                <th className="border border-slate-300 px-4 py-3">Subject</th>
                <th className="border border-slate-300 px-4 py-3">Status</th>
                <th className="border border-slate-300 px-4 py-3">Date</th>
                <th className="border border-slate-300 px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMessages.map((item) => (
                <tr key={item.serialNo} className="transition-colors duration-150 hover:bg-slate-50">
                  <td className="border border-slate-300 px-4 py-3 text-center font-medium text-gray-600">{item.serialNo}</td>
                  <td className="border border-slate-300 px-4 py-3 font-medium text-gray-800">{item.fullName}</td>
                  <td className="border border-slate-300 px-4 py-3 text-gray-600">{item.email}</td>
                  <td className="border border-slate-300 px-4 py-3 text-gray-700">{item.subject}</td>
                  <td className="border border-slate-300 px-4 py-3">
                    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusPillStyles[item.status]}`}>{item.status}</span>
                  </td>
                  <td className="border border-slate-300 px-4 py-3 text-gray-600">{item.date}</td>
                  <td className="border border-slate-300 px-4 py-3">
                    <div className="flex items-center justify-center gap-4 text-base">
                      <button className="text-emerald-600 transition-colors hover:text-emerald-800" title="Read message"><FaEye /></button>
                      <button className="text-blue-600 transition-colors hover:text-blue-800" title="Edit message"><FaRegEdit /></button>
                      <button className="text-rose-600 transition-colors hover:text-rose-800" title="Delete message"><FaRegTrashAlt /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap flex-col gap-3 pt-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-slate-600 sm:text-sm">Showing <b>{filteredMessages.length}</b> records out of <b>{messages.length}</b>.</span>
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:justify-center sm:gap-3 sm:overflow-visible sm:px-0 text-sm">
            <button className="flex h-8 w-8 flex-none items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors duration-300 hover:bg-orange-500 hover:text-white"><FaArrowLeft /></button>
            <button className="flex h-8 w-8 flex-none items-center justify-center rounded border border-orange-400 bg-orange-500 font-semibold text-white">1</button>
            <button className="flex h-8 w-8 flex-none items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors duration-300 hover:bg-orange-500 hover:text-white"><FaArrowRight /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
