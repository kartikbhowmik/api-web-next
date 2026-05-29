"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCheckCircle,
  FaEllipsisH,
  FaExclamationTriangle,
  FaHourglassHalf,
  FaSearch,
  FaSync,
  FaTimes,
} from "react-icons/fa";

type PaymentStatus = "success" | "failed" | "pending";
type PaymentFilter = "all" | PaymentStatus;

type PaymentRow = {
  id: string;
  username: string;
  amount: number;
  pyqSet: string;
  validityInMonths: number;
  paymentId: string;
  status: PaymentStatus;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  gatewaySignature: string;
  gateway: "razorpay" | "stripe";
  currency: "INR";
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
};

type StatusMeta = {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  borderClass: string;
  activeBgClass: string;
  hoverClass: string;
};

const statusMeta: Record<PaymentStatus, StatusMeta> = {
  success: {
    label: "Success",
    icon: FaCheckCircle,
    colorClass: "text-emerald-600",
    borderClass: "border-emerald-500",
    activeBgClass: "bg-emerald-500",
    hoverClass: "hover:bg-emerald-500",
  },
  failed: {
    label: "Failed",
    icon: FaExclamationTriangle,
    colorClass: "text-rose-600",
    borderClass: "border-rose-500",
    activeBgClass: "bg-rose-500",
    hoverClass: "hover:bg-rose-500",
  },
  pending: {
    label: "Pending",
    icon: FaHourglassHalf,
    colorClass: "text-amber-600",
    borderClass: "border-amber-500",
    activeBgClass: "bg-amber-500",
    hoverClass: "hover:bg-amber-500",
  },
};

const initialPayments: PaymentRow[] = [
  { id: "1", username: "kartik_bhowmik", amount: 300, pyqSet: "ssc_gd", validityInMonths: 1, paymentId: "pay_RP_8F20G12A", status: "success", gatewayOrderId: "order_RP_81A", gatewayPaymentId: "rzp_pay_391A", gatewaySignature: "sig_3487", gateway: "razorpay", currency: "INR", createdAt: "2026-05-02T09:30:00.000Z", updatedAt: "2026-05-02T09:31:12.000Z" },
  { id: "2", username: "hitesh_choudhary", amount: 150, pyqSet: "ssc_chsl", validityInMonths: 3, paymentId: "pay_RP_8F20G12B", status: "failed", gatewayOrderId: "order_RP_81B", gatewayPaymentId: "rzp_pay_391B", gatewaySignature: "sig_3488", gateway: "razorpay", currency: "INR", failureReason: "UPI handle timeout", createdAt: "2026-05-03T11:02:00.000Z", updatedAt: "2026-05-03T11:03:19.000Z" },
  { id: "3", username: "piyush_garg", amount: 100, pyqSet: "ssc_mts", validityInMonths: 2, paymentId: "pay_RP_8F20G12C", status: "pending", gatewayOrderId: "order_RP_81C", gatewayPaymentId: "rzp_pay_391C", gatewaySignature: "sig_3489", gateway: "razorpay", currency: "INR", createdAt: "2026-05-04T16:45:00.000Z", updatedAt: "2026-05-04T16:46:10.000Z" },
  { id: "4", username: "shreya_sen", amount: 90, pyqSet: "ssc_gd", validityInMonths: 1, paymentId: "pay_RP_8F20G12D", status: "success", gatewayOrderId: "order_RP_81D", gatewayPaymentId: "rzp_pay_391D", gatewaySignature: "sig_3490", gateway: "razorpay", currency: "INR", createdAt: "2026-05-06T06:35:00.000Z", updatedAt: "2026-05-06T06:36:34.000Z" },
  { id: "5", username: "anshul_verma", amount: 200, pyqSet: "ssc_chsl", validityInMonths: 2, paymentId: "pay_RP_8F20G12E", status: "failed", gatewayOrderId: "order_RP_81E", gatewayPaymentId: "rzp_pay_391E", gatewaySignature: "sig_3491", gateway: "razorpay", currency: "INR", failureReason: "Insufficient balance", createdAt: "2026-05-07T13:15:00.000Z", updatedAt: "2026-05-07T13:17:00.000Z" },
  { id: "6", username: "akash_mehta", amount: 60, pyqSet: "ssc_mts", validityInMonths: 1, paymentId: "pay_RP_8F20G12F", status: "success", gatewayOrderId: "order_RP_81F", gatewayPaymentId: "rzp_pay_391F", gatewaySignature: "sig_3492", gateway: "razorpay", currency: "INR", createdAt: "2026-05-08T08:00:00.000Z", updatedAt: "2026-05-08T08:00:55.000Z" },
  { id: "7", username: "ravi_tripathi", amount: 120, pyqSet: "ssc_gd", validityInMonths: 4, paymentId: "pay_RP_8F20G12G", status: "pending", gatewayOrderId: "order_RP_81G", gatewayPaymentId: "rzp_pay_391G", gatewaySignature: "sig_3493", gateway: "razorpay", currency: "INR", createdAt: "2026-05-09T19:05:00.000Z", updatedAt: "2026-05-09T19:05:59.000Z" },
  { id: "8", username: "sneha_gupta", amount: 300, pyqSet: "ssc_chsl", validityInMonths: 6, paymentId: "pay_RP_8F20G12H", status: "success", gatewayOrderId: "order_RP_81H", gatewayPaymentId: "rzp_pay_391H", gatewaySignature: "sig_3494", gateway: "razorpay", currency: "INR", createdAt: "2026-05-10T14:41:00.000Z", updatedAt: "2026-05-10T14:42:20.000Z" },
  { id: "9", username: "naman_singh", amount: 50, pyqSet: "ssc_mts", validityInMonths: 1, paymentId: "pay_RP_8F20G12I", status: "failed", gatewayOrderId: "order_RP_81I", gatewayPaymentId: "rzp_pay_391I", gatewaySignature: "sig_3495", gateway: "razorpay", currency: "INR", failureReason: "Card declined", createdAt: "2026-05-12T10:22:00.000Z", updatedAt: "2026-05-12T10:23:12.000Z" },
  { id: "10", username: "devansh_kumar", amount: 100, pyqSet: "ssc_gd", validityInMonths: 2, paymentId: "pay_RP_8F20G12J", status: "pending", gatewayOrderId: "order_RP_81J", gatewayPaymentId: "rzp_pay_391J", gatewaySignature: "sig_3496", gateway: "razorpay", currency: "INR", createdAt: "2026-05-13T18:27:00.000Z", updatedAt: "2026-05-13T18:29:05.000Z" },
];

const pageSize = 10;

export default function PaymentsAdminPage() {
  const [activeFilter, setActiveFilter] = useState<PaymentFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [payments, setPayments] = useState<PaymentRow[]>(initialPayments);
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [openActionsFor, setOpenActionsFor] = useState<string | null>(null);
  const [viewingRecord, setViewingRecord] = useState<PaymentRow | null>(null);
  const actionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (!actionRef.current?.contains(event.target as Node)) {
        setOpenActionsFor(null);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const summary = useMemo(() => {
    return payments.reduce(
      (acc, row) => {
        acc[row.status].totalAmount += row.amount;
        acc[row.status].totalTransactions += 1;
        return acc;
      },
      {
        success: { totalAmount: 0, totalTransactions: 0 },
        failed: { totalAmount: 0, totalTransactions: 0 },
        pending: { totalAmount: 0, totalTransactions: 0 },
      },
    );
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return payments.filter((row) => {
      const categoryMatch = activeFilter === "all" || row.status === activeFilter;
      const searchMatch =
        q.length === 0 ||
        [row.username, row.pyqSet, row.paymentId, row.status, row.gatewayOrderId, row.gatewayPaymentId]
          .join(" ")
          .toLowerCase()
          .includes(q);
      return categoryMatch && searchMatch;
    });
  }, [activeFilter, searchTerm, payments]);

  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const paginatedRows = filteredPayments.slice(startIndex, startIndex + pageSize);


  const applyStatusFilter = (status: PaymentStatus) => {
    setActiveFilter(status);
    setCurrentPage(1);
    setOpenActionsFor(null);
  };

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2800);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setPayments([...initialPayments]);
    setActiveFilter("all");
    setSearchTerm("");
    setCurrentPage(1);
    setOpenActionsFor(null);
    window.setTimeout(() => {
      setRefreshing(false);
      showToast("Payments refreshed successfully.");
    }, 550);
  };

  return (
    <section className="space-y-8">
      {toast && <div className="pointer-events-none fixed right-5 top-5 z-[90] w-full max-w-sm"><div className="admin-toast relative flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-700 shadow-2xl"><FaCheckCircle className="text-emerald-500" />{toast}</div></div>}
      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {(Object.keys(statusMeta) as PaymentStatus[]).map((status) => {
          const meta = statusMeta[status];
          const Icon = meta.icon;
          const isActive = activeFilter === status;
          return (
            <article
              key={status}
              onClick={() => applyStatusFilter(status)}
              className={`group min-w-[220px] cursor-pointer rounded-2xl border bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:min-w-0 sm:p-5 ${isActive ? `${meta.borderClass} ring-2 ring-orange-200` : "border-gray-200 hover:border-orange-300"}`}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className={`text-sm font-medium ${meta.colorClass}`}>{meta.label}</h2>
                <Icon className={`text-lg ${meta.colorClass} transition-transform duration-300 group-hover:scale-110`} />
              </div>
              {/* <p className="text-sm text-gray-500">Total Amount</p> */}
              <p className={`text-2xl font-bold ${meta.colorClass}`}>₹{summary[status].totalAmount.toLocaleString("en-IN")}</p>
              <p className="mt-1 text-xs text-gray-600">Total no of transactions: <span className="font-semibold">{summary[status].totalTransactions}</span></p>
            </article>
          );
        })}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:gap-3 sm:overflow-visible sm:px-0">
            <button onClick={handleRefresh} disabled={refreshing} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-blue-500 text-blue-500 transition-colors duration-300 hover:bg-blue-500 hover:text-white disabled:cursor-wait disabled:opacity-70" title="Refresh"><FaSync className={refreshing ? "animate-spin" : ""} /></button>
            <button onClick={() => { setActiveFilter("all"); setCurrentPage(1); }} className={`h-8 cursor-pointer rounded border px-4 font-semibold transition-colors duration-300 ${activeFilter === "all" ? "border-blue-500 bg-blue-500 text-white" : "border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"}`}>All</button>
            {(["success", "failed", "pending"] as PaymentStatus[]).map((status) => {
              const meta = statusMeta[status];
              const isActive = activeFilter === status;
              return (
                <button
                  key={status}
                  onClick={() => applyStatusFilter(status)}
                  className={`h-8 cursor-pointer rounded border px-4 font-semibold transition-colors duration-300 ${isActive ? `${meta.borderClass} ${meta.activeBgClass} text-white` : `${meta.borderClass} ${meta.colorClass} ${meta.hoverClass} hover:text-white`}`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>

          <div className="flex w-full items-center lg:w-auto">
            <input type="text" value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} placeholder="Search..." className="h-9 w-full min-w-0 rounded-l border border-gray-300 px-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-orange-400 sm:px-4 lg:w-96" />
            <button className="flex h-9 w-10 cursor-pointer items-center justify-center rounded-r bg-gray-900 text-white transition-colors duration-300 hover:bg-gray-700" title="Search"><FaSearch /></button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-xs">
            <thead><tr className="bg-orange-100 text-left text-slate-800"><th className="border border-slate-300 px-4 py-3 text-center">Serial no</th><th className="border border-slate-300 px-4 py-3">Username</th><th className="border border-slate-300 px-4 py-3">Amount</th><th className="border border-slate-300 px-4 py-3">PYQ Set</th><th className="border border-slate-300 px-4 py-3">Validity</th><th className="border border-slate-300 px-4 py-3">Payment ID</th><th className="border border-slate-300 px-4 py-3">Status</th><th className="border border-slate-300 px-4 py-3 text-center">Actions</th></tr></thead>
            <tbody>
              {paginatedRows.map((row, index) => (
                <tr key={row.id} className="transition-colors duration-150 hover:bg-slate-50">
                  <td className="border border-slate-300 px-4 py-3 text-center font-medium text-gray-600">{String(startIndex + index + 1).padStart(2, "0")}</td>
                  <td className="border border-slate-300 px-4 py-3 font-medium text-blue-800 hover:underline cursor-pointer">{row.username}</td>
                  <td className={`border border-slate-300 px-4 py-3 ${row.status === "success" ? "text-green-700" : row.status === "failed" ? "text-red-700" : "text-orange-400" }`}>₹{row.amount}</td>
                  <td className="border border-slate-300 px-4 py-3 text-gray-700">{row.pyqSet}</td>
                  <td className="border border-slate-300 px-4 py-3 text-gray-700">{row.validityInMonths} month</td>
                  <td className="border border-slate-300 px-4 py-3 text-gray-600">{row.paymentId}</td>
                  <td className="border border-slate-300 px-4 py-3">
                    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${row.status === "success" ? "border-emerald-200 bg-emerald-100 text-emerald-700" : row.status === "failed" ? "border-rose-200 bg-rose-100 text-rose-700" : "border-amber-200 bg-amber-100 text-amber-700"}`}>{row.status}</span>
                  </td>
                  <td className="border border-slate-300 px-4 py-3 text-center">
                    <div className="relative inline-flex" ref={openActionsFor === row.id ? actionRef : null}>
                      <button onClick={() => setOpenActionsFor((prev) => (prev === row.id ? null : row.id))} className="rounded p-2 text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 cursor-pointer" title="Actions"><FaEllipsisH /></button>
                      {openActionsFor === row.id && (
                        <div className="absolute right-0 top-10 z-20 min-w-28 animate-in fade-in zoom-in-95 rounded-lg border border-gray-200 bg-white p-1 shadow-xl duration-150">
                          <button onClick={() => { setViewingRecord(row); setOpenActionsFor(null); }} className="w-full rounded-md px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-orange-50 hover:text-orange-600 cursor-pointer">View</button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedRows.length === 0 && (
                <tr>
                  <td colSpan={8} className="border border-slate-300 px-4 py-10 text-center text-gray-500">No records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 pt-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-slate-600 sm:text-sm">Showing <b>{filteredPayments.length === 0 ? 0 : paginatedRows.length}</b> records <b>({filteredPayments.length === 0 ? "0-0" : `${startIndex + 1}-${Math.min(startIndex + pageSize, filteredPayments.length)}`})</b> out-of <b>{filteredPayments.length}</b> records.</span>
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:justify-center sm:gap-3 sm:overflow-visible sm:px-0 text-sm">
            <button onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))} disabled={safeCurrentPage === 1} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors duration-300 enabled:hover:bg-orange-500 enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-40"><FaArrowLeft /></button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNo) => (
              <button key={pageNo} onClick={() => setCurrentPage(pageNo)} className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-orange-400 font-semibold transition-colors duration-300 ${pageNo === safeCurrentPage ? "bg-orange-500 text-white" : "bg-white text-orange-500 hover:bg-orange-500 hover:text-white"}`}>{pageNo}</button>
            ))}
            <button onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))} disabled={safeCurrentPage === totalPages} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-orange-400 bg-white font-semibold text-orange-500 transition-colors duration-300 enabled:hover:bg-orange-500 enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-40"><FaArrowRight /></button>
          </div>
        </div>
      </div>

      {viewingRecord && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center px-4 py-6 sm:px-6">
          <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={() => setViewingRecord(null)} />
          <div className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-300 sm:w-[70vw]">
            <button onClick={() => setViewingRecord(null)} className="absolute right-4 top-4 rounded p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"><FaTimes /></button>
            <h3 className="text-xl font-semibold text-slate-900">Payment details</h3>
            <p className="mt-1 text-sm text-slate-500">Complete transaction payload aligned with Payment model.</p>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {Object.entries(viewingRecord).map(([key, value]) => (
                <div key={key} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{key}</p>
                  <p className="mt-1 break-all text-sm font-medium text-slate-800">{String(value ?? "-")}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
