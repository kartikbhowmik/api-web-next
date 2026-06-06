"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { extractApiError } from "@/lib/api-client";
import { FaBlog, FaComments, FaGraduationCap, FaRegFile, FaEnvelope, FaUpload, FaMoneyBillWave, FaUsers } from "react-icons/fa";

const statConfig = [
  { label: "Blogs", link: "/dashboard/admin/blogs", key: "blogs", icon: FaBlog },
  { label: "Classes", link: "/dashboard/admin/courses", key: "classes", icon: FaGraduationCap },
  { label: "PYQs", link: "/dashboard/admin/pyqs", key: "pyqs", icon: FaRegFile },
  { label: "Users", link: "/dashboard/admin/users", key: "users", icon: FaUsers },
  { label: "Comments", link: "/dashboard/admin/comments", key: "comments", icon: FaComments },
  { label: "Messages", link: "/dashboard/admin/messages", key: "messages", icon: FaEnvelope },
  { label: "Storage", link: "/dashboard/admin/storage", key: "storageBytes", icon: FaUpload },
  { label: "Revenue", link: "/dashboard/admin/payments", key: "revenue", icon: FaMoneyBillWave },
];

type DashboardStats = {
  blogs: number;
  classes: number;
  pyqs: number;
  users: number;
  comments: number;
  messages: number;
  storageBytes: number;
  youtubeStorageBytes: number;
  revenue: number;
};

type DashboardStatsResponse = {
  success: boolean;
  message: string;
  data: DashboardStats;
};

const initialStats: DashboardStats = {
  blogs: 0,
  classes: 0,
  pyqs: 0,
  users: 0,
  comments: 0,
  messages: 0,
  storageBytes: 0,
  youtubeStorageBytes: 0,
  revenue: 0,
};

function formatBytes(bytes: number) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** exponent).toLocaleString("en-IN", { maximumFractionDigits: exponent === 0 ? 0 : 1 })} ${units[exponent]}`;
}

function formatStatValue(key: keyof DashboardStats, value: number, stats: DashboardStats) {
  if (key === "storageBytes") {
    return (
      <>
        {formatBytes(value)} <span className="text-base font-semibold text-gray-400">({formatBytes(stats.youtubeStorageBytes)})</span>
      </>
    );
  }
  if (key === "youtubeStorageBytes") return formatBytes(value);
  if (key === "revenue") return value.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
  return value.toLocaleString("en-IN");
}

function StatValueSkeleton() {
  return (
    <span className="inline-flex h-9 w-24 animate-pulse rounded-xl bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100" aria-label="Loading value" />
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function fetchStats() {
      try {
        const response = await axios.get<DashboardStatsResponse>("/api/v1/admin/dashboard");
        if (mounted) setStats(response.data.data);
      } catch (error) {
        const apiError = extractApiError(error);
        if (mounted) setErrorMessage(apiError.message);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    fetchStats();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section>
      {errorMessage && <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{errorMessage}</div>}
      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-5">
        {statConfig.map((item) => {
          const Icon = item.icon;
          return (
            <Link href={item.link} prefetch key={item.label} className="block min-w-[220px] flex-none sm:min-w-0 sm:flex-auto">
              <article className="group min-w-[220px] flex-none rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl sm:min-w-0 sm:flex-auto sm:p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-medium text-gray-500 group-hover:text-orange-500">{item.label}</h2>
                  <Icon className="text-lg text-gray-500 transition-transform duration-300 group-hover:scale-110 group-hover:text-orange-500" />
                </div>
                <p className="flex min-h-9 items-center text-2xl font-bold text-gray-700 transition-colors duration-300 group-hover:text-orange-500">
                  {isLoading ? <StatValueSkeleton /> : formatStatValue(item.key as keyof DashboardStats, stats[item.key as keyof DashboardStats], stats)}
                </p>
              </article>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
