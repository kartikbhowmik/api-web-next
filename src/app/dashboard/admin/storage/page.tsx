"use client";

import { useMemo, useState } from "react";

type StorageTabKey = "youtube" | "s3";

type StorageTab = {
  key: StorageTabKey;
  label: string;
};

const STORAGE_TABS: StorageTab[] = [
  { key: "youtube", label: "Youtube" },
  { key: "s3", label: "AWS S3" },
];

export default function UploadsAdminPage() {
  const [activeTab, setActiveTab] = useState<StorageTabKey>("youtube");

  const activeTabData = useMemo(
    () => STORAGE_TABS.find((tab) => tab.key === activeTab) ?? STORAGE_TABS[0],
    [activeTab],
  );

  return (
    <section className="p-2 sm:p-4">
      <nav className="border-b border-gray-200">
        <div className="flex gap-6 overflow-x-auto">
          {STORAGE_TABS.map((tab) => {
            const isActive = tab.key === activeTab;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={[
                  "relative whitespace-nowrap border-b-2 px-1 py-3 text-sm font-medium transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/60 focus-visible:ring-offset-2",
                  isActive
                    ? "border-orange-500 text-gray-900"
                    : "border-transparent text-gray-500 hover:text-gray-800",
                ].join(" ")}
                aria-pressed={isActive}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="pt-4 text-sm text-gray-700 transition-opacity duration-300 ease-out">
        Data for {activeTabData.key}
      </div>
    </section>
  );
}
