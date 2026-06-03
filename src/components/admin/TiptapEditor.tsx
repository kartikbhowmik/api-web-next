"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import { EditorContent, Extension, Mark, Node, mergeAttributes, useEditor, type Editor as TiptapEditorInstance } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  FaAlignCenter,
  FaAlignJustify,
  FaAlignLeft,
  FaAlignRight,
  FaBold,
  FaCode,
  FaCompress,
  FaEraser,
  FaExpand,
  FaHighlighter,
  FaImage,
  FaItalic,
  FaLink,
  FaListOl,
  FaListUl,
  FaPlayCircle,
  FaRedo,
  FaSearch,
  FaStrikethrough,
  FaSubscript,
  FaSuperscript,
  FaTable,
  FaTimes,
  FaUnderline,
  FaUndo,
} from "react-icons/fa";

type MediaAsset = {
  id: string;
  name: string;
  key?: string;
  url?: string;
  yt_vdo_source?: string;
  provider?: string;
  category?: string;
  mime_type?: string;
  extension?: string;
};
type PaginationState = { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean };
type MediaKind = "image" | "video";
type LinkForm = { href: string; text: string; target: string; rel: string; title: string };
type MediaForm = { url: string; alt: string; title: string; width: string; height: string; alignment: string; border: string; radius: string };
type EditorStats = { characters: number; words: number };

type EditorCommands = TiptapEditorInstance["commands"] & {
  updateAttributes: (typeOrName: string, attributes: Record<string, unknown>) => boolean;
};
type ChainCommands = {
  extendMarkRange: (name: string) => ChainCommands;
  insertContent: (value: unknown) => ChainCommands;
  redo: () => ChainCommands;
  run: () => boolean;
  setLink: (attrs: Record<string, string>) => ChainCommands;
  setMark: (name: string, attrs: Record<string, string | null>) => ChainCommands;
  setParagraph: () => ChainCommands;
  toggleBold: () => ChainCommands;
  toggleBulletList: () => ChainCommands;
  toggleHeading: (attrs: { level: 1 | 2 | 3 | 4 | 5 | 6 }) => ChainCommands;
  toggleItalic: () => ChainCommands;
  toggleMark: (name: string) => ChainCommands;
  toggleOrderedList: () => ChainCommands;
  toggleStrike: () => ChainCommands;
  undo: () => ChainCommands;
};

const FONT_FAMILIES = [
  { label: "Inter / Sans", value: "Inter, ui-sans-serif, system-ui, sans-serif" },
  { label: "Arial", value: "Arial, Helvetica, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Times New Roman", value: '"Times New Roman", Times, serif' },
  { label: "Courier New", value: '"Courier New", Courier, monospace' },
  { label: "Trebuchet MS", value: '"Trebuchet MS", Helvetica, sans-serif' },
  { label: "Verdana", value: "Verdana, Geneva, sans-serif" },
];
const FONT_SIZES = ["12px", "14px", "16px", "18px", "20px", "24px", "28px", "32px", "40px"];
const COLOR_SWATCHES = ["#111827", "#2563eb", "#16a34a", "#dc2626", "#9333ea", "#ea580c", "#64748b"];
const TARGET_OPTIONS = [
  { label: "Same tab", value: "_self" },
  { label: "New tab", value: "_blank" },
  { label: "Parent", value: "_parent" },
  { label: "Top", value: "_top" },
];
const defaultLinkForm: LinkForm = { href: "https://", rel: "noopener noreferrer", target: "_blank", text: "", title: "" };
const defaultMediaForm: MediaForm = { alignment: "center", alt: "", border: "0", height: "", radius: "12", title: "", url: "", width: "" };

const TextStyle = Mark.create({
  name: "textStyle",
  addAttributes() {
    return {
      color: { default: null, parseHTML: (element) => element.style.color || null, renderHTML: (attrs) => (attrs.color ? { style: `color: ${attrs.color}` } : {}) },
      fontFamily: { default: null, parseHTML: (element) => element.style.fontFamily || null, renderHTML: (attrs) => (attrs.fontFamily ? { style: `font-family: ${attrs.fontFamily}` } : {}) },
      fontSize: { default: null, parseHTML: (element) => element.style.fontSize || null, renderHTML: (attrs) => (attrs.fontSize ? { style: `font-size: ${attrs.fontSize}` } : {}) },
      backgroundColor: { default: null, parseHTML: (element) => element.style.backgroundColor || null, renderHTML: (attrs) => (attrs.backgroundColor ? { style: `background-color: ${attrs.backgroundColor}` } : {}) },
      verticalAlign: { default: null, parseHTML: (element) => element.style.verticalAlign || null, renderHTML: (attrs) => (attrs.verticalAlign ? { style: `vertical-align: ${attrs.verticalAlign}; font-size: 0.75em` } : {}) },
    };
  },
  parseHTML() {
    return [{ tag: "span", getAttrs: (element) => ((element as HTMLElement).hasAttribute("style") ? null : false) }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["span", mergeAttributes(HTMLAttributes), 0];
  },
});

const Underline = Mark.create({
  name: "underline",
  parseHTML() { return [{ tag: "u" }, { style: "text-decoration-line=underline" }, { style: "text-decoration=underline" }]; },
  renderHTML({ HTMLAttributes }) { return ["u", mergeAttributes(HTMLAttributes), 0]; },
});

const BlogImage = Node.create({
  name: "image",
  group: "block",
  draggable: true,
  atom: true,
  addAttributes() {
    return {
      src: { default: null }, alt: { default: "" }, title: { default: "" }, width: { default: "" }, height: { default: "" }, align: { default: "center" }, border: { default: "0" }, radius: { default: "12" },
    };
  },
  parseHTML() { return [{ tag: "img[src]" }]; },
  renderHTML({ HTMLAttributes }) {
    const { align, border, radius, ...attrs } = HTMLAttributes;
    const margin = align === "left" ? "1.5rem auto 1.5rem 0" : align === "right" ? "1.5rem 0 1.5rem auto" : "1.5rem auto";
    return ["img", mergeAttributes(attrs, { class: "max-w-full shadow-sm", style: `display:block;margin:${margin};border:${border || 0}px solid #e2e8f0;border-radius:${radius || 0}px;` })];
  },
});

const BlogVideo = Node.create({
  name: "videoEmbed",
  group: "block",
  draggable: true,
  atom: true,
  addAttributes() {
    return { src: { default: null }, title: { default: "YouTube video" }, width: { default: "100%" }, height: { default: "360" }, align: { default: "center" }, border: { default: "0" }, radius: { default: "12" } };
  },
  parseHTML() { return [{ tag: "iframe[src*='youtube']" }]; },
  renderHTML({ HTMLAttributes }) {
    const { align, border, radius, ...attrs } = HTMLAttributes;
    const margin = align === "left" ? "1.5rem auto 1.5rem 0" : align === "right" ? "1.5rem 0 1.5rem auto" : "1.5rem auto";
    return ["iframe", mergeAttributes(attrs, { allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share", allowfullscreen: "true", style: `display:block;max-width:100%;margin:${margin};border:${border || 0}px solid #e2e8f0;border-radius:${radius || 0}px;` })];
  },
});

const SimpleTable = Node.create({
  name: "simpleTable",
  group: "block",
  atom: true,
  addAttributes() { return { rows: { default: 3 }, cols: { default: 3 } }; },
  parseHTML() { return [{ tag: "table" }]; },
  renderHTML({ HTMLAttributes }) {
    const rows = Number(HTMLAttributes.rows || 3);
    const cols = Number(HTMLAttributes.cols || 3);
    return ["table", { class: "my-6 w-full border-collapse overflow-hidden rounded-xl border border-slate-300 text-sm" }, ["tbody", ...Array.from({ length: rows }, (_, row) => ["tr", ...Array.from({ length: cols }, (_, col) => [row === 0 ? "th" : "td", { class: "border border-slate-300 px-3 py-2 text-left" }, row === 0 ? `Heading ${col + 1}` : "Cell"])])]];
  },
});

const TextAlignment = Extension.create({
  name: "textAlignment",
  addGlobalAttributes() {
    return [{
      types: ["heading", "paragraph"],
      attributes: { textAlign: { default: null, parseHTML: (element) => element.style.textAlign || null, renderHTML: (attrs) => (attrs.textAlign ? { style: `text-align: ${attrs.textAlign}` } : {}) } },
    }];
  },
});

export type TiptapEditorProps = { error?: boolean; onChange: (html: string) => void; placeholder?: string; value: string };
type ToolbarButtonProps = { active?: boolean; children: React.ReactNode; disabled?: boolean; label: string; onClick: () => void };

function editorCommands(editor: TiptapEditorInstance | null) { return editor?.commands as EditorCommands | undefined; }
function editorChain(editor: TiptapEditorInstance | null) { return editor?.chain().focus() as unknown as ChainCommands | undefined; }
function getEditorStats(editor: TiptapEditorInstance | null): EditorStats {
  if (!editor) return { characters: 0, words: 0 };
  const text = editor.state.doc.textContent.trim();
  return { characters: editor.state.doc.textContent.length, words: text ? text.split(/\s+/).length : 0 };
}
function normalizeExternalUrl(value: string, allowedProtocols = ["http:", "https:", "mailto:"]) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    return allowedProtocols.includes(url.protocol) ? trimmed : "";
  } catch {
    try {
      const url = new URL(`https://${trimmed}`);
      return allowedProtocols.includes(url.protocol) ? url.toString() : "";
    } catch { return ""; }
  }
}
function getYoutubeVideoId(value?: string) {
  const trimmed = value?.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes("youtu.be")) return url.pathname.split("/").filter(Boolean)[0] ?? "";
    if (url.pathname.startsWith("/embed/")) return url.pathname.split("/").filter(Boolean)[1] ?? "";
    return url.searchParams.get("v") ?? trimmed;
  } catch { return trimmed; }
}
function getYoutubeEmbedUrl(value?: string) {
  const videoId = getYoutubeVideoId(value);
  return videoId ? `https://www.youtube.com/embed/${encodeURIComponent(videoId)}` : "";
}
function ToolbarButton({ active = false, children, disabled = false, label, onClick }: ToolbarButtonProps) {
  return <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className={`inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-xl border px-3 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${active ? "border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-200" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"}`}>{children}</button>;
}

export default function TiptapEditor({ error = false, onChange, placeholder = "Start writing blog content...", value }: TiptapEditorProps) {
  const [isCodeView, setIsCodeView] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [htmlCode, setHtmlCode] = useState(value || "");
  const [stats, setStats] = useState<EditorStats>({ characters: 0, words: 0 });
  const [selectedColor, setSelectedColor] = useState("#111827");
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkForm, setLinkForm] = useState<LinkForm>(defaultLinkForm);
  const [mediaModal, setMediaModal] = useState<MediaKind | null>(null);
  const [mediaItems, setMediaItems] = useState<MediaAsset[]>([]);
  const [mediaSearch, setMediaSearch] = useState("");
  const [mediaPage, setMediaPage] = useState(1);
  const [mediaPagination, setMediaPagination] = useState<PaginationState>({ page: 1, limit: 9, total: 0, totalPages: 1, hasNextPage: false, hasPrevPage: false });
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaForm, setMediaForm] = useState<MediaForm>(defaultMediaForm);
  const [, setToolbarTick] = useState(0);

  const extensions = useMemo(() => [StarterKit.configure({ heading: { levels: [1, 2, 3, 4, 5, 6] }, link: { autolink: true, defaultProtocol: "https", HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" }, openOnClick: false, protocols: ["http", "https", "mailto"] } }), TextStyle, Underline, BlogImage, BlogVideo, SimpleTable, TextAlignment], []);
  const editor = useEditor({
    extensions,
    content: value || "",
    immediatelyRender: false,
    editorProps: { attributes: { class: "blog-tiptap-editor prose max-w-none focus:outline-none min-h-full w-full px-5 py-4 text-sm leading-7 text-slate-800 outline-none", "data-placeholder": placeholder } },
    onCreate: ({ editor }) => setStats(getEditorStats(editor)),
    onUpdate: ({ editor }) => { const nextHtml = editor.getHTML(); setStats(getEditorStats(editor)); setToolbarTick((tick) => tick + 1); if (!isCodeView) onChange(nextHtml); },
    onSelectionUpdate: ({ editor }) => { setStats(getEditorStats(editor)); setToolbarTick((tick) => tick + 1); },
  });

  useEffect(() => {
    if (!editor || isCodeView) return;
    const currentHtml = editor.getHTML();
    if (value !== currentHtml) {
      editor.commands.setContent(value || "", { emitUpdate: false });
      queueMicrotask(() => setStats(getEditorStats(editor)));
    }
  }, [editor, isCodeView, value]);

  useEffect(() => {
    if (!mediaModal) return;
    let active = true;
    const type = mediaModal === "video" ? "video" : "thumbnail";
    async function loadMedia() {
      setMediaLoading(true);
      try {
        const response = await fetch(`/api/v1/admin/blogs/media?type=${type}&search=${encodeURIComponent(mediaSearch)}&page=${mediaPage}&limit=${mediaPagination.limit}`);
        const payload = await response.json().catch(() => ({}));
        if (!active) return;
        setMediaItems(response.ok ? payload.data ?? [] : []);
        setMediaPagination(payload.pagination ?? { page: mediaPage, limit: mediaPagination.limit, total: 0, totalPages: 1, hasNextPage: false, hasPrevPage: mediaPage > 1 });
      } finally { if (active) setMediaLoading(false); }
    }
    const timeout = window.setTimeout(loadMedia, 180);
    return () => { active = false; window.clearTimeout(timeout); };
  }, [mediaModal, mediaPage, mediaPagination.limit, mediaSearch]);

  const formattingDisabled = isCodeView || !editor;
  const chain = editorChain(editor);
  const commands = editorCommands(editor);
  const currentHeading = editor ? ([1, 2, 3, 4, 5, 6].find((level) => editor.isActive("heading", { level }))?.toString() ?? "paragraph") : "paragraph";

  const switchMode = () => {
    if (!editor) return;
    if (isCodeView) {
      editor.commands.setContent(htmlCode || "");
      const nextHtml = editor.getHTML();
      setStats(getEditorStats(editor)); onChange(nextHtml); setHtmlCode(nextHtml); setIsCodeView(false); return;
    }
    setHtmlCode(editor.getHTML()); setIsCodeView(true);
  };
  const changeHeading = (level: string) => {
    if (level === "paragraph") { chain?.setParagraph(); return; }
    chain?.toggleHeading({ level: Number(level) as 1 | 2 | 3 | 4 | 5 | 6 });
  };
  const applyTextStyle = (attrs: Record<string, string | null>) => chain?.setMark("textStyle", attrs).run();
  const openLinkModal = () => {
    const attrs = editor?.getAttributes("link") ?? {};
    const selectedText = editor ? editor.state.doc.textBetween(editor.state.selection.from, editor.state.selection.to, " ") : "";
    setLinkForm({ href: (attrs.href as string) || "https://", rel: (attrs.rel as string) || "noopener noreferrer", target: (attrs.target as string) || "_blank", text: selectedText, title: (attrs.title as string) || "" });
    setLinkModalOpen(true);
  };
  const submitLink = () => {
    if (!editor || !linkForm.href.trim()) return;
    const href = normalizeExternalUrl(linkForm.href);
    if (!href) return;
    const attrs = { href, rel: linkForm.rel.trim(), target: linkForm.target, title: linkForm.title.trim() };
    if (linkForm.text.trim()) editor.chain().focus().insertContent({ type: "text", text: linkForm.text.trim(), marks: [{ type: "link", attrs }] }).run();
    else (editor.chain().focus() as unknown as ChainCommands).extendMarkRange("link").setLink(attrs).run();
    setLinkModalOpen(false);
  };
  const openMediaModal = (kind: MediaKind) => { setMediaModal(kind); setMediaSearch(""); setMediaPage(1); setMediaForm(defaultMediaForm); };
  const chooseMedia = (asset: MediaAsset) => {
    setMediaForm((prev) => ({ ...prev, title: asset.name ?? "", alt: asset.name ?? "", url: mediaModal === "video" ? asset.yt_vdo_source || asset.url || asset.key || asset.name : asset.url || asset.key || "" }));
  };
  const insertMedia = () => {
    if (!editor || !mediaModal || !mediaForm.url.trim()) return;
    const source = mediaModal === "video" ? getYoutubeEmbedUrl(mediaForm.url) : normalizeExternalUrl(mediaForm.url, ["http:", "https:"]);
    if (!source) return;
    const attrs = { src: source, title: mediaForm.title.trim(), alt: mediaForm.alt.trim(), width: mediaForm.width.trim() || (mediaModal === "video" ? "100%" : undefined), height: mediaForm.height.trim() || (mediaModal === "video" ? "360" : undefined), align: mediaForm.alignment, border: mediaForm.border, radius: mediaForm.radius };
    editor.chain().focus().insertContent({ type: mediaModal === "video" ? "videoEmbed" : "image", attrs }).run();
    setMediaModal(null);
  };
  const setAlignment = (align: string) => {
    const target = editor?.isActive("heading") ? "heading" : "paragraph";
    commands?.updateAttributes(target, { textAlign: align });
  };

  return (
    <div className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xl shadow-slate-100 transition-all ${error ? "border-rose-500" : "border-gray-300"} ${isFullscreen ? "fixed inset-0 z-[70] h-screen w-screen rounded-none" : "relative h-[620px] max-h-[80vh]"}`}>
      <div className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 backdrop-blur">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3">
          <ToolbarButton label="Undo" disabled={formattingDisabled || !editor?.can().undo()} onClick={() => chain?.undo()}><FaUndo /></ToolbarButton>
          <ToolbarButton label="Redo" disabled={formattingDisabled || !editor?.can().redo()} onClick={() => chain?.redo()}><FaRedo /></ToolbarButton>
          <ToolbarButton label={isCodeView ? "Switch to rich text" : "Switch to HTML code"} active={isCodeView} disabled={!editor} onClick={switchMode}><FaCode /></ToolbarButton>
          <ToolbarButton label={isFullscreen ? "Minimize editor" : "Maximize editor"} active={isFullscreen} onClick={() => setIsFullscreen((current) => !current)}>{isFullscreen ? <FaCompress /> : <FaExpand />}</ToolbarButton>
          <select disabled={formattingDisabled} aria-label="Font family" className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 outline-none disabled:cursor-not-allowed disabled:opacity-40" defaultValue="" onChange={(event) => applyTextStyle({ fontFamily: event.target.value || null })}><option value="">Default font</option>{FONT_FAMILIES.map((font) => <option key={font.value} value={font.value}>{font.label}</option>)}</select>
          <select disabled={formattingDisabled} aria-label="Heading level" value={currentHeading} onChange={(event) => changeHeading(event.target.value)} className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 outline-none disabled:cursor-not-allowed disabled:opacity-40"><option value="paragraph">Paragraph</option>{[1, 2, 3, 4, 5, 6].map((level) => <option key={level} value={level}>H{level}</option>)}</select>
          <select disabled={formattingDisabled} aria-label="Font size" className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 outline-none disabled:cursor-not-allowed disabled:opacity-40" defaultValue="" onChange={(event) => applyTextStyle({ fontSize: event.target.value || null })}><option value="">Size</option>{FONT_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}</select>
          <label className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600" title="Text color"><span className="h-5 w-5 rounded-full border border-slate-200" style={{ backgroundColor: selectedColor }} /><input type="color" disabled={formattingDisabled} aria-label="Text color" className="h-5 w-7 cursor-pointer rounded border-0 bg-transparent p-0 disabled:cursor-not-allowed disabled:opacity-40" value={selectedColor} onChange={(event) => { setSelectedColor(event.target.value); applyTextStyle({ color: event.target.value }); }} /></label>
          <div className="flex items-center gap-1"><button type="button" aria-label="Reset text color" title="Reset text color" disabled={formattingDisabled} onClick={() => applyTextStyle({ color: null })} className="grid h-6 w-6 cursor-pointer place-items-center rounded-full border border-slate-300 bg-white text-[10px] text-slate-500 shadow transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-40"><FaEraser /></button>{COLOR_SWATCHES.map((color) => <button key={color} type="button" aria-label={`Set text color ${color}`} disabled={formattingDisabled} onClick={() => { setSelectedColor(color); applyTextStyle({ color }); }} className={`h-6 w-6 cursor-pointer rounded-full border border-white shadow ring-1 transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-40 ${selectedColor === color ? "ring-2 ring-blue-500" : "ring-slate-200"}`} style={{ backgroundColor: color }} />)}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2 p-3">
          <ToolbarButton label="Bold" active={Boolean(editor?.isActive("bold"))} disabled={formattingDisabled || !editor?.can().toggleBold()} onClick={() => chain?.toggleBold()}><FaBold /></ToolbarButton>
          <ToolbarButton label="Italic" active={Boolean(editor?.isActive("italic"))} disabled={formattingDisabled || !editor?.can().toggleItalic()} onClick={() => chain?.toggleItalic()}><FaItalic /></ToolbarButton>
          <ToolbarButton label="Underline" active={Boolean(editor?.isActive("underline"))} disabled={formattingDisabled} onClick={() => chain?.toggleMark("underline").run()}><FaUnderline /></ToolbarButton>
          <ToolbarButton label="Strike" active={Boolean(editor?.isActive("strike"))} disabled={formattingDisabled || !editor?.can().toggleStrike()} onClick={() => chain?.toggleStrike()}><FaStrikethrough /></ToolbarButton>
          <ToolbarButton label="Bullet list" active={Boolean(editor?.isActive("bulletList"))} disabled={formattingDisabled} onClick={() => chain?.toggleBulletList()}><FaListUl /></ToolbarButton>
          <ToolbarButton label="Ordered list" active={Boolean(editor?.isActive("orderedList"))} disabled={formattingDisabled} onClick={() => chain?.toggleOrderedList()}><FaListOl /></ToolbarButton>
          <ToolbarButton label="Add link" active={Boolean(editor?.isActive("link"))} disabled={formattingDisabled} onClick={openLinkModal}><FaLink /></ToolbarButton>
          <ToolbarButton label="Add image" disabled={formattingDisabled} onClick={() => openMediaModal("image")}><FaImage /></ToolbarButton>
          <ToolbarButton label="Add video" disabled={formattingDisabled} onClick={() => openMediaModal("video")}><FaPlayCircle /></ToolbarButton>
          <ToolbarButton label="Highlight" disabled={formattingDisabled} onClick={() => applyTextStyle({ backgroundColor: "#fef08a" })}><FaHighlighter /></ToolbarButton>
          <ToolbarButton label="Superscript" disabled={formattingDisabled} onClick={() => applyTextStyle({ verticalAlign: "super" })}><FaSuperscript /></ToolbarButton>
          <ToolbarButton label="Subscript" disabled={formattingDisabled} onClick={() => applyTextStyle({ verticalAlign: "sub" })}><FaSubscript /></ToolbarButton>
          <ToolbarButton label="Insert table" disabled={formattingDisabled} onClick={() => chain?.insertContent({ type: "simpleTable", attrs: { rows: 3, cols: 3 } })}><FaTable /></ToolbarButton>
          {[{ icon: <FaAlignLeft />, label: "Align left", value: "left" }, { icon: <FaAlignCenter />, label: "Align center", value: "center" }, { icon: <FaAlignRight />, label: "Align right", value: "right" }, { icon: <FaAlignJustify />, label: "Justify", value: "justify" }].map((item) => <ToolbarButton key={item.value} label={item.label} disabled={formattingDisabled} onClick={() => setAlignment(item.value)}>{item.icon}</ToolbarButton>)}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-hidden bg-gradient-to-b from-white to-slate-50">{isCodeView ? <textarea value={htmlCode} onChange={(event) => setHtmlCode(event.target.value)} spellCheck={false} className="h-full w-full resize-none overflow-y-auto border-0 bg-slate-950 p-5 font-mono text-sm leading-7 text-slate-100 outline-none selection:bg-blue-500/40" aria-label="Raw HTML editor" /> : <div className="h-full overflow-y-auto"><EditorContent editor={editor} /></div>}</div>
      <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-500"><span>{isCodeView ? "HTML code view" : "Rich text view"}</span><span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">Word Count: {stats.words} · Character Count: {stats.characters}</span></div>

      {linkModalOpen && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"><div className="w-full max-w-xl rounded-3xl bg-white p-5 shadow-2xl"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold text-slate-950">Add link</h2><button type="button" onClick={() => setLinkModalOpen(false)} className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100"><FaTimes /></button></div><div className="grid gap-4"><label><span className="mb-1 block text-xs font-bold uppercase text-slate-500">URL</span><input value={linkForm.href} onChange={(event) => setLinkForm((prev) => ({ ...prev, href: event.target.value }))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" /></label><label><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Text</span><input value={linkForm.text} onChange={(event) => setLinkForm((prev) => ({ ...prev, text: event.target.value }))} placeholder="Leave empty to link selected text" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" /></label><div className="grid gap-4 sm:grid-cols-2"><label><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Target</span><select value={linkForm.target} onChange={(event) => setLinkForm((prev) => ({ ...prev, target: event.target.value }))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500">{TARGET_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label><label><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Title</span><input value={linkForm.title} onChange={(event) => setLinkForm((prev) => ({ ...prev, title: event.target.value }))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" /></label></div><label><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Rel</span><input value={linkForm.rel} onChange={(event) => setLinkForm((prev) => ({ ...prev, rel: event.target.value }))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" /></label></div><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setLinkModalOpen(false)} className="rounded-full border border-slate-300 px-5 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50">Cancel</button><button type="button" onClick={submitLink} className="rounded-full bg-blue-600 px-5 py-2 text-sm font-bold text-white hover:bg-blue-700">Add</button></div></div></div>}

      {mediaModal && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"><div className="max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl"><div className="flex items-center justify-between border-b border-slate-200 p-5"><div><h2 className="text-xl font-bold text-slate-950">Add {mediaModal}</h2><p className="text-sm text-slate-500">Choose from storage or paste a direct {mediaModal === "video" ? "YouTube" : "image"} URL.</p></div><button type="button" onClick={() => setMediaModal(null)} className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100"><FaTimes /></button></div><div className="grid max-h-[72vh] gap-5 overflow-y-auto p-5 lg:grid-cols-[minmax(0,1fr)_320px]"><div className="space-y-4"><div className="relative"><FaSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input value={mediaSearch} onChange={(event) => { setMediaSearch(event.target.value); setMediaPage(1); }} className="w-full rounded-2xl border border-slate-300 py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500" placeholder="Search storage..." /></div>{mediaLoading ? <div className="flex min-h-48 items-center justify-center text-sm font-bold text-slate-500">Loading media...</div> : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{mediaItems.map((asset) => { const source = mediaModal === "video" ? asset.yt_vdo_source || asset.url || asset.key : asset.url || asset.key; const embed = mediaModal === "video" ? getYoutubeEmbedUrl(source) : ""; return <button key={asset.id} type="button" onClick={() => chooseMedia(asset)} className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:border-blue-300 hover:shadow-lg"><div className="aspect-video bg-slate-100">{embed ? <iframe src={embed} title={asset.name} className="h-full w-full" /> : source ? <img src={source} alt={asset.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-slate-400">No preview</div>}</div><div className="p-3"><p className="truncate text-sm font-bold text-slate-900">{asset.name}</p><p className="mt-1 truncate text-xs text-slate-500">{source || asset.id}</p></div></button>; })}</div>}<div className="flex items-center justify-between text-sm font-semibold text-slate-600"><span>Page {mediaPagination.page} of {mediaPagination.totalPages} · {mediaPagination.total} records</span><div className="flex gap-2"><button type="button" onClick={() => setMediaPage((page) => Math.max(1, page - 1))} disabled={!mediaPagination.hasPrevPage || mediaLoading} className="rounded-full border border-slate-200 px-4 py-2 disabled:opacity-40">Previous</button><button type="button" onClick={() => setMediaPage((page) => page + 1)} disabled={!mediaPagination.hasNextPage || mediaLoading} className="rounded-full border border-slate-200 px-4 py-2 disabled:opacity-40">Next</button></div></div></div><div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4"><label><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Direct URL</span><input value={mediaForm.url} onChange={(event) => setMediaForm((prev) => ({ ...prev, url: event.target.value }))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" /></label><label><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Alt / description</span><input value={mediaForm.alt} onChange={(event) => setMediaForm((prev) => ({ ...prev, alt: event.target.value }))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" /></label><label><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Title</span><input value={mediaForm.title} onChange={(event) => setMediaForm((prev) => ({ ...prev, title: event.target.value }))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" /></label><div className="grid grid-cols-2 gap-3"><label><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Width</span><input value={mediaForm.width} onChange={(event) => setMediaForm((prev) => ({ ...prev, width: event.target.value }))} placeholder="100%" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" /></label><label><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Height</span><input value={mediaForm.height} onChange={(event) => setMediaForm((prev) => ({ ...prev, height: event.target.value }))} placeholder="360" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" /></label></div><label><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Alignment</span><select value={mediaForm.alignment} onChange={(event) => setMediaForm((prev) => ({ ...prev, alignment: event.target.value }))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></label><div className="grid grid-cols-2 gap-3"><label><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Border px</span><input value={mediaForm.border} onChange={(event) => setMediaForm((prev) => ({ ...prev, border: event.target.value }))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" /></label><label><span className="mb-1 block text-xs font-bold uppercase text-slate-500">Radius px</span><input value={mediaForm.radius} onChange={(event) => setMediaForm((prev) => ({ ...prev, radius: event.target.value }))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" /></label></div></div></div><div className="flex justify-end gap-2 border-t border-slate-100 p-5"><button type="button" onClick={() => setMediaModal(null)} className="rounded-full border border-slate-300 px-5 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50">Cancel</button><button type="button" onClick={insertMedia} className="rounded-full bg-blue-600 px-5 py-2 text-sm font-bold text-white hover:bg-blue-700">Add</button></div></div></div>}
    </div>
  );
}
