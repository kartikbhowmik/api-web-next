"use client";

import { useMemo, useState } from "react";

type StorageTabKey = "youtube" | "aws-s3";

type StorageTab = {
  key: StorageTabKey;
  label: string;
  title: string;
  description: string;
  highlights: string[];
};

const STORAGE_TABS: StorageTab[] = [
  {
    key: "youtube",
    label: "Youtube",
    title: "Youtube Storage Integration",
    description:
      "Placeholder content for Youtube assets and channel sync settings. This section is ready for API-backed metrics, playlists, and upload tasks.",
    highlights: [
      "Latest channel sync: 12 minutes ago",
      "Queued video imports: 4",
      "Webhook status: Connected",
    ],
  },
  {
    key: "aws-s3",
    label: "AWS S3",
    title: "AWS S3 Storage Buckets",
    description:
      "Placeholder content for AWS S3 buckets, object lifecycle policies, and access control summaries. Prepared for future API integration.",
    highlights: [
      "Active buckets monitored: 3",
      "Objects uploaded (24h): 128",
      "Signed URL service: Healthy",
    ],
  },
];

export default function UploadsAdminPage() {
  const [activeTab, setActiveTab] = useState<StorageTabKey>("youtube");

  const activeTabData = useMemo(
    () => STORAGE_TABS.find((tab) => tab.key === activeTab) ?? STORAGE_TABS[0],
    [activeTab],
  );

  return (
    <section className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-sm sm:p-6">
      <header className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-gray-900 sm:text-2xl">Storage Integrations</h2>
        <p className="mt-2 text-sm text-gray-600 sm:text-base">
          Manage platform storage providers with a flexible, API-ready tab interface.
        </p>
      </header>

      <nav className="mb-6 overflow-x-auto">
        <div className="inline-flex min-w-full gap-2 rounded-xl border border-gray-200 bg-gray-50 p-1 sm:min-w-0">
          {STORAGE_TABS.map((tab) => {
            const isActive = tab.key === activeTab;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={[
                  "flex-1 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
                  isActive
                    ? "bg-white text-blue-700 shadow-sm"
                    : "text-gray-600 hover:bg-white/70 hover:text-gray-900",
                ].join(" ")}
                aria-pressed={isActive}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      <article className="rounded-xl border border-gray-200 bg-gradient-to-b from-white to-gray-50/40 p-5 sm:p-6">
        <h3 className="text-lg font-semibold text-gray-900">{activeTabData.title}</h3>
        <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">{activeTabData.description}</p>

        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {activeTabData.highlights.map((item) => (
            <li
              key={item}
              className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 shadow-sm"
            >
              {item}
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}
