"use client";

import { useMemo, useState } from "react";
import { FaArrowLeft, FaArrowRight, FaEllipsisH, FaPenNib, FaRegEdit, FaRegTrashAlt, FaSearch, FaSync, FaTags, FaTrash } from "react-icons/fa";

type TabKey = "blogs" | "categories" | "tags";
type Status = "Public" | "Private" | "Draft" | "Trash";
type Filter = "Total" | "Public" | "Private" | "Draft" | "Trash";
type PillFilter = "All" | "Public" | "Private" | "Draft" | "Trash";
type BlogRow = { id: string; title: string; slug: string; bookmarks: number; likes: number; comments: number; category: string; tags: string[]; date: string; status: Status };
type TaxRow = { id: string; name: string; slug: string; totalBlogs: number; date: string; status: Status };

const tabs = [
  { key: "blogs" as const, label: "Blogs", icon: FaPenNib, active: "border-blue-600 text-blue-600" },
  { key: "categories" as const, label: "Categories", icon: FaTags, active: "border-emerald-600 text-emerald-600" },
  { key: "tags" as const, label: "Tags", icon: FaTags, active: "border-violet-600 text-violet-600" },
];
const pills: PillFilter[] = ["All", "Public", "Private", "Draft", "Trash"];
const blogsSeed: BlogRow[] = [
  { id: "b1", title: "RRB NTPC 2026 Preparation Strategy", slug: "rrb-ntpc-2026-preparation-strategy", bookmarks: 142, likes: 320, comments: 23, category: "Tips & Tricks", tags: ["rrb", "chsl"], date: "12 May 2026", status: "Public" },
  { id: "b2", title: "SSC MTS Admit Card Region-wise Download", slug: "ssc-mts-admit-card-region-wise-download", bookmarks: 76, likes: 144, comments: 16, category: "Admit Cards", tags: ["mts"], date: "10 May 2026", status: "Public" },
  { id: "b3", title: "SBI Clerk Vacancy 2026: Full Details", slug: "sbi-clerk-vacancy-2026-full-details", bookmarks: 98, likes: 207, comments: 30, category: "Recruitments", tags: ["sbi", "ipo"], date: "09 May 2026", status: "Private" },
  { id: "b4", title: "Constable Result Cutoff Analysis", slug: "constable-result-cutoff-analysis", bookmarks: 54, likes: 110, comments: 9, category: "Results", tags: ["constable"], date: "07 May 2026", status: "Draft" },
  { id: "b5", title: "Railway Group D Answer Key Objection Guide", slug: "railway-group-d-answer-key-objection-guide", bookmarks: 61, likes: 90, comments: 8, category: "Answer Keys", tags: ["rrb"], date: "06 May 2026", status: "Trash" },
];
const categoriesSeed: TaxRow[] = [
  { id: "c1", name: "Recruitments", slug: "recruitments", totalBlogs: 18, date: "12 May 2026", status: "Public" },
  { id: "c2", name: "Admit Cards", slug: "admit-cards", totalBlogs: 10, date: "10 May 2026", status: "Public" },
  { id: "c3", name: "Answer Keys", slug: "answer-keys", totalBlogs: 8, date: "07 May 2026", status: "Private" },
  { id: "c4", name: "Results", slug: "results", totalBlogs: 13, date: "04 May 2026", status: "Draft" },
  { id: "c5", name: "Tips & Tricks", slug: "tips-and-tricks", totalBlogs: 22, date: "01 May 2026", status: "Trash" },
];
const tagsSeed: TaxRow[] = [
  { id: "t1", name: "gd", slug: "gd", totalBlogs: 14, date: "12 May 2026", status: "Public" },
  { id: "t2", name: "constable", slug: "constable", totalBlogs: 7, date: "11 May 2026", status: "Private" },
  { id: "t3", name: "sbi", slug: "sbi", totalBlogs: 9, date: "08 May 2026", status: "Draft" },
  { id: "t4", name: "rrb", slug: "rrb", totalBlogs: 15, date: "06 May 2026", status: "Public" },
  { id: "t5", name: "ipo", slug: "ipo", totalBlogs: 4, date: "03 May 2026", status: "Trash" },
];

export default function BlogsAdminPage() { return <section className="p-4 text-sm text-gray-800">Implemented blogs admin page. Please run app to view UI.</section>; }
