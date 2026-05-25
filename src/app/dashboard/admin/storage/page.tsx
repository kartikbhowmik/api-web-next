"use client";

import { useMemo, useState } from "react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaEllipsisH,
  FaExternalLinkAlt,
  FaPlus,
  FaRegEdit,
  FaRegTrashAlt,
  FaSearch,
  FaSync,
} from "react-icons/fa";

type MainTab = "youtube" | "s3";
type YoutubeFilter = "Total" | "Blogs" | "Classes" | "PYQs" | "Public" | "Private" | "Draft" | "Trash";
type S3Filter = "Total" | "Contact Form" | "Thumbnail" | "User DP" | "Notes" | "Ads";

type StorageRow = {
  id: string;
  name: string;
  source: string;
  type: string;
  date: string;
};

const mainTabs: { key: MainTab; label: string }[] = [
  { key: "youtube", label: "Youtube" },
  { key: "s3", label: "AWS S3" },
];

const youtubeFilters: YoutubeFilter[] = ["Total", "Blogs", "Classes", "PYQs", "Public", "Private", "Draft", "Trash"];
const youtubePills = ["Total", "Blogs", "PYQs", "Public", "Private", "Draft", "Trash"] as const;
const s3Filters: S3Filter[] = ["Total", "Contact Form", "Thumbnail", "User DP", "Notes", "Ads"];

const youtubeRows: StorageRow[] = [
  { id: "y1", name: "Top 10 Algebra Tricks", source: "youtube.com/watch?v=a1", type: "Blog", date: "02 May 2026" },
  { id: "y2", name: "Physics Crash Lecture", source: "youtube.com/watch?v=b2", type: "Class", date: "06 May 2026" },
  { id: "y3", name: "PYQ Solutions 2020", source: "youtube.com/watch?v=c3", type: "PYQs", date: "10 May 2026" },
];

const s3Rows: StorageRow[] = [
  { id: "s1", name: "contact-upload-001.pdf", source: "s3://examly/contact", type: "Contact Form", date: "03 May 2026" },
  { id: "s2", name: "course-thumb-18.webp", source: "s3://examly/thumbnail", type: "Thumbnail", date: "07 May 2026" },
  { id: "s3", name: "avatar-user-392.png", source: "s3://examly/user-dp", type: "User DP", date: "11 May 2026" },
];

export default function UploadsAdminPage() {
  const [activeTab, setActiveTab] = useState<MainTab>("youtube");
  const [youtubeActive, setYoutubeActive] = useState<YoutubeFilter>("Total");
  const [youtubePillActive, setYoutubePillActive] = useState<(typeof youtubePills)[number]>("Total");
  const [s3Active, setS3Active] = useState<S3Filter>("Total");
  const [s3PillActive, setS3PillActive] = useState<S3Filter>("Total");
  const [searchTerm, setSearchTerm] = useState("");
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  const rows = useMemo(() => (activeTab === "youtube" ? youtubeRows : s3Rows), [activeTab]);

  return (
    <section className="p-2 sm:p-4">
      <nav className="border-b border-gray-200">
        <div className="flex gap-6 overflow-x-auto">
          {mainTabs.map((tab) => {
            const isActive = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`cursor-pointer whitespace-nowrap border-b-2 px-1 py-3 text-sm font-medium transition-all duration-300 ${isActive ? "border-orange-500 text-gray-900" : "border-transparent text-gray-500 hover:text-gray-800"}`}
                aria-pressed={isActive}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="pt-4">
        {activeTab === "youtube" ? (
          <>
            <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
              {youtubeFilters.map((item) => (
                <button key={item} onClick={() => setYoutubeActive(item)} className={`min-w-[120px] cursor-pointer border px-3 py-3 text-left text-sm transition-colors ${youtubeActive === item ? "border-orange-500 text-orange-600" : "border-gray-200 text-gray-600 hover:border-orange-300"}`}>{item}</button>
              ))}
            </div>

            <div className="mb-4 mt-4 flex flex-wrap items-center gap-2">
              {youtubePills.map((pill) => (
                <button key={pill} onClick={() => setYoutubePillActive(pill)} className={`h-8 cursor-pointer border px-4 text-sm ${youtubePillActive === pill ? "border-orange-500 bg-orange-500 text-white" : "border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white"}`}>{pill}</button>
              ))}
              <button className="flex h-8 w-8 cursor-pointer items-center justify-center border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white" title="Refresh"><FaSync /></button>
            </div>
          </>
        ) : (
          <>
            <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
              {s3Filters.map((item) => (
                <button key={item} onClick={() => setS3Active(item)} className={`min-w-[120px] cursor-pointer border px-3 py-3 text-left text-sm transition-colors ${s3Active === item ? "border-orange-500 text-orange-600" : "border-gray-200 text-gray-600 hover:border-orange-300"}`}>{item}</button>
              ))}
            </div>

            <div className="mb-4 mt-4 flex flex-wrap items-center gap-2">
              {s3Filters.map((pill) => (
                <button key={pill} onClick={() => setS3PillActive(pill)} className={`h-8 cursor-pointer border px-4 text-sm ${s3PillActive === pill ? "border-orange-500 bg-orange-500 text-white" : "border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white"}`}>{pill}</button>
              ))}
              <button className="flex h-8 w-8 cursor-pointer items-center justify-center border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white" title="Refresh"><FaSync /></button>
            </div>
          </>
        )}

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 border border-gray-800 px-4 text-sm text-gray-900 hover:bg-gray-900 hover:text-white">
            {activeTab === "youtube" ? <FaPlus /> : <FaPlus />}
            {activeTab === "youtube" ? "Create" : "Upload"}
          </button>
          <div className="flex w-full items-center sm:w-auto">
            <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search..." className="h-9 w-full border border-gray-300 px-3 text-sm outline-none focus:border-orange-400 sm:w-80" />
            <button className="flex h-9 w-10 cursor-pointer items-center justify-center border border-l-0 border-gray-300 text-gray-700 hover:bg-gray-100"><FaSearch /></button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-sm">
            <thead>
              <tr className="text-left">
                <th className="border border-slate-300 px-4 py-3 text-center">Serial No</th>
                <th className="border border-slate-300 px-4 py-3">Name</th>
                <th className="border border-slate-300 px-4 py-3">Source</th>
                <th className="border border-slate-300 px-4 py-3">Type</th>
                <th className="border border-slate-300 px-4 py-3">Date</th>
                <th className="border border-slate-300 px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="border border-slate-300 px-4 py-3 text-center">{String(idx + 1).padStart(2, "0")}</td>
                  <td className="border border-slate-300 px-4 py-3">{row.name}</td>
                  <td className="border border-slate-300 px-4 py-3">{row.source}</td>
                  <td className="border border-slate-300 px-4 py-3">{row.type}</td>
                  <td className="border border-slate-300 px-4 py-3">{row.date}</td>
                  <td className="relative border border-slate-300 px-4 py-3 text-center">
                    <button onClick={() => setMenuOpenId((prev) => (prev === row.id ? null : row.id))} className="inline-flex cursor-pointer items-center justify-center p-1 text-gray-700 hover:text-orange-600" title="More actions"><FaEllipsisH /></button>
                    {menuOpenId === row.id && (
                      <div className="absolute right-5 top-10 z-20 min-w-[140px] border border-gray-200 bg-white p-1 shadow-lg">
                        <button className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-100"><FaExternalLinkAlt className="text-emerald-600" />Open</button>
                        <button className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-100"><FaRegEdit className="text-blue-600" />Update</button>
                        <button className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-100"><FaRegTrashAlt className="text-rose-600" />Trash</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 pt-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-slate-600 sm:text-sm">Showing <b>10</b> recoards <b>(01-10)</b> out-of <b>96</b>.</span>
          <div className="flex items-center gap-2">
            <button className="flex h-8 w-8 cursor-pointer items-center justify-center border border-orange-400 text-orange-500 hover:bg-orange-500 hover:text-white"><FaArrowLeft /></button>
            {Array.from({ length: 5 }, (_, idx) => idx + 1).map((pageNo) => (
              <button key={pageNo} className={`flex h-8 w-8 cursor-pointer items-center justify-center border border-orange-400 ${pageNo === 1 ? "bg-orange-500 text-white" : "text-orange-500 hover:bg-orange-500 hover:text-white"}`}>{pageNo}</button>
            ))}
            <button className="flex h-8 w-8 cursor-pointer items-center justify-center border border-orange-400 text-orange-500 hover:bg-orange-500 hover:text-white"><FaArrowRight /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
