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
  borderClass: string;
  hoverClass: string;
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
  { label: "All", value: "96", icon: FaEnvelope, colorClass: "text-blue-500", borderClass: "border-blue-500", hoverClass: "hover:bg-blue-500" },
  { label: "New", value: "16", icon: MdMarkEmailUnread, colorClass: "text-purple-500", borderClass: "border-purple-500", hoverClass: "hover:bg-purple-500" },
  { label: "Replied", value: "54", icon: FaReply, colorClass: "text-emerald-500", borderClass: "border-emerald-500", hoverClass: "hover:bg-emerald-500" },
  { label: "Spam", value: "05", icon: FaExclamationCircle, colorClass: "text-amber-500", borderClass: "border-amber-500", hoverClass: "hover:bg-amber-500" },
  { label: "Trash", value: "21", icon: FaRegTrashAlt, colorClass: "text-rose-500", borderClass: "border-rose-500", hoverClass: "hover:bg-rose-500" },
];

const messages: MessageRow[] = [
  { serialNo: "01", fullName: "Kartik Bhowmik", email: "kartikbhowmik158@gmail.com", subject: "Feedback", status: "New", date: "01 Apr 2026" },
  { serialNo: "02", fullName: "Rohit Sharma", email: "rohitsharma@gmail.com", subject: "Feedback", status: "Replied", date: "03 Apr 2026" },
  { serialNo: "03", fullName: "Hitesh Choudhary", email: "hiteshchoudhary@gmail.com", subject: "Support Request", status: "Spam", date: "05 Apr 2026" },
  { serialNo: "04", fullName: "Piyush Garg", email: "piyushgarg@gmail.com", subject: "Payment Failure", status: "Trash", date: "08 Apr 2026" },
  { serialNo: "05", fullName: "Ananya Sen", email: "ananyasen@example.com", subject: "Course Inquiry", status: "New", date: "10 Apr 2026" },
  { serialNo: "06", fullName: "Vikram Malhotra", email: "vikram.m@gmail.com", subject: "Refund Status", status: "Replied", date: "12 Apr 2026" },
  { serialNo: "07", fullName: "Sarah Jenkins", email: "sarah.j@outlook.com", subject: "Promo Offers", status: "Spam", date: "15 Apr 2026" },
  { serialNo: "08", fullName: "Kabir Das", email: "kabirdas@gmail.com", subject: "Certificate Mistake", status: "New", date: "18 Apr 2026" },
  { serialNo: "09", fullName: "Meera Patel", email: "meera.patel@yahoo.com", subject: "Corporate Portal", status: "Replied", date: "21 Apr 2026" },
  { serialNo: "10", fullName: "David Miller", email: "davidm@example.com", subject: "Broken Link", status: "Trash", date: "25 Apr 2026" },
];

const statusPillStyles: Record<MessageStatus, string> = {
  New: "bg-purple-100 text-purple-700 border-purple-200",
  Replied: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Spam: "bg-amber-100 text-amber-700 border-amber-200",
  Trash: "bg-rose-100 text-rose-700 border-rose-200",
};

const paginationColorMap: Record<number, string> = {
  1: "border-orange-400 bg-orange-500 text-white",
  2: "border-blue-400 text-blue-500 hover:bg-blue-500 hover:text-white",
  3: "border-purple-400 text-purple-500 hover:bg-purple-500 hover:text-white",
  4: "border-emerald-400 text-emerald-500 hover:bg-emerald-500 hover:text-white",
  5: "border-amber-400 text-amber-500 hover:bg-amber-500 hover:text-white",
  6: "border-rose-400 text-rose-500 hover:bg-rose-500 hover:text-white",
  7: "border-cyan-400 text-cyan-500 hover:bg-cyan-500 hover:text-white",
  8: "border-fuchsia-400 text-fuchsia-500 hover:bg-fuchsia-500 hover:text-white",
  9: "border-lime-400 text-lime-500 hover:bg-lime-500 hover:text-white",
  10: "border-slate-400 text-slate-600 hover:bg-slate-600 hover:text-white",
};

export default function MessagesAdminPage() {
  const [activeFilter, setActiveFilter] = useState<MessageFilter>("All");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredMessages = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return messages.filter((item) => {
      const matchesFilter = activeFilter === "All" || item.status === activeFilter;
      const matchesSearch =
        q.length === 0 || [item.fullName, item.email, item.subject, item.status, item.date].some((v) => v.toLowerCase().includes(q));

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
                  className={`h-8 cursor-pointer rounded border px-4 font-semibold transition-colors duration-300 ${
                    isActive ? `${card.borderClass} ${card.hoverClass.replace("hover:", "")} text-white` : `${card.borderClass} ${card.colorClass} ${card.hoverClass} hover:text-white`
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
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-blue-500 text-blue-500 transition-colors duration-300 hover:bg-blue-500 hover:text-white"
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
              placeholder="Search..."
              className="h-9 w-full min-w-0 rounded-l border border-gray-300 px-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-orange-400 sm:px-4 lg:w-96"
            />
            <button className="flex h-9 w-10 cursor-pointer items-center justify-center rounded-r bg-gray-900 text-white transition-colors duration-300 hover:bg-gray-700" title="Search">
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
                      <button className="cursor-pointer text-emerald-600 transition-colors hover:text-emerald-800" title="Read message"><FaEye /></button>
                      <button className="cursor-pointer text-blue-600 transition-colors hover:text-blue-800" title="Edit message"><FaRegEdit /></button>
                      <button className="cursor-pointer text-rose-600 transition-colors hover:text-rose-800" title="Delete message"><FaRegTrashAlt /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap flex-col gap-3 pt-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-slate-600 sm:text-sm">Showing <b>10</b> recoards, <b>(01-10)</b> out-of <b>96</b>.</span>
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:justify-center sm:gap-3 sm:overflow-visible sm:px-0 text-sm">
            <button className="flex h-8 w-8 cursor-pointer flex-none items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors duration-300 hover:bg-orange-500 hover:text-white"><FaArrowLeft /></button>
            {Array.from({ length: 10 }, (_, idx) => idx + 1).map((pageNo) => (
              <button
                key={pageNo}
                className={`flex h-8 w-8 cursor-pointer flex-none items-center justify-center rounded border font-semibold transition-colors duration-300 ${paginationColorMap[pageNo]}`}
              >
                {pageNo}
              </button>
            ))}
            <button className="flex h-8 w-8 cursor-pointer flex-none items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors duration-300 hover:bg-orange-500 hover:text-white"><FaArrowRight /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
