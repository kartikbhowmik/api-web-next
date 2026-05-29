import {
  FaBell,
  FaBookOpen,
  FaCogs,
  FaDatabase,
  FaEnvelope,
  FaGlobeAsia,
  FaKey,
  FaRegSave,
  FaRobot,
  FaShieldAlt,
  FaSlidersH,
  FaUpload,
} from "react-icons/fa";

const settingGroups = [
  {
    title: "Website identity",
    description: "Control public branding, SEO defaults, and support identity from one API-backed source.",
    icon: FaGlobeAsia,
    fields: ["Site name", "Primary domain", "SEO title suffix", "Support email"],
  },
  {
    title: "Content defaults",
    description: "Set publishing rules for blogs, PYQs, courses, comments, and static pages.",
    icon: FaBookOpen,
    fields: ["Default visibility", "Comment moderation", "Draft autosave", "Trash retention"],
  },
  {
    title: "Storage providers",
    description: "Prepare upload routing for YouTube, AWS S3, thumbnails, notes, ads, and user images.",
    icon: FaUpload,
    fields: ["Active provider", "Max upload size", "Allowed MIME types", "CDN base URL"],
  },
  {
    title: "Security & access",
    description: "Manage admin roles, session policy, login providers, and destructive-action approvals.",
    icon: FaShieldAlt,
    fields: ["Admin roles", "MFA requirement", "Session timeout", "Audit logging"],
  },
  {
    title: "Automation",
    description: "Configure API-friendly jobs for backups, sitemap refreshes, indexing, and stale data cleanup.",
    icon: FaRobot,
    fields: ["Backup schedule", "Sitemap rebuild", "Index refresh", "Queue retries"],
  },
  {
    title: "Notifications",
    description: "Centralize email, admin alerts, contact-message routing, payment alerts, and moderation updates.",
    icon: FaBell,
    fields: ["SMTP profile", "Admin recipients", "Payment alerts", "Moderation digest"],
  },
];

const quickSettings = [
  { label: "Maintenance mode", value: "Off", tone: "text-emerald-700 bg-emerald-50 border-emerald-200" },
  { label: "Public registration", value: "On", tone: "text-emerald-700 bg-emerald-50 border-emerald-200" },
  { label: "Comment review", value: "Required", tone: "text-orange-700 bg-orange-50 border-orange-200" },
  { label: "API cache", value: "Enabled", tone: "text-blue-700 bg-blue-50 border-blue-200" },
];

const integrations = [
  { name: "Email service", status: "Ready", icon: FaEnvelope },
  { name: "Object storage", status: "Needs env", icon: FaDatabase },
  { name: "Admin API keys", status: "Scoped", icon: FaKey },
  { name: "System controls", status: "Draft", icon: FaCogs },
];

export default function SettingsAdminPage() {
  return (
    <section className="space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-slate-950 via-blue-900 to-orange-500 p-6 text-white sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-blue-100 ring-1 ring-white/20">
                <FaSlidersH /> API friendly control center
              </p>
              <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Website Settings</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-blue-50 sm:text-base">
                A scalable settings workspace for managing branding, content behavior, storage, security, automation, and notifications without scattering config across admin pages.
              </p>
            </div>
            <button className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-blue-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50 sm:w-auto">
              <FaRegSave /> Save Settings
            </button>
          </div>
        </div>

        <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickSettings.map((item) => (
            <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{item.label}</p>
              <span className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-bold ${item.tone}`}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="grid gap-4 md:grid-cols-2">
          {settingGroups.map((group) => {
            const Icon = group.icon;
            return (
              <article key={group.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-xl">
                <div className="mb-4 flex items-start gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-orange-50 text-orange-500 ring-1 ring-orange-100">
                    <Icon />
                  </span>
                  <div>
                    <h2 className="font-bold text-slate-900">{group.title}</h2>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{group.description}</p>
                  </div>
                </div>
                <div className="grid gap-2">
                  {group.fields.map((field) => (
                    <div key={field} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
                      <span className="font-semibold text-slate-600">{field}</span>
                      <span className="rounded-full bg-white px-2 py-1 font-medium text-slate-400 ring-1 ring-slate-200">API mapped</span>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Integration health</h2>
            <p className="mt-1 text-sm text-slate-500">Designed so these cards can be hydrated from `/api/admin/settings/health` later.</p>
            <div className="mt-4 space-y-3">
              {integrations.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.name} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-3">
                    <span className="inline-flex items-center gap-3 text-sm font-semibold text-slate-700"><Icon className="text-blue-500" /> {item.name}</span>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-500 ring-1 ring-slate-200">{item.status}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 text-blue-900">
            <h2 className="text-lg font-bold">Future API shape</h2>
            <p className="mt-2 text-sm leading-6">
              Store each setting as a typed key/value record with module, environment, visibility, validation schema, updatedBy, and audit metadata. This keeps the UI scalable as more admin modules are added.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
