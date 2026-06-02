"use client";

import { useEffect, useMemo, useState } from "react";
import { EditorContent, Extension, Mark, Node, mergeAttributes, useEditor, type Editor as TiptapEditorInstance } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  FaBold,
  FaCode,
  FaExpand,
  FaImage,
  FaItalic,
  FaLink,
  FaListOl,
  FaListUl,
  FaMinus,
  FaPalette,
  FaRedo,
  FaUndo,
} from "react-icons/fa";
import { FaCompress } from "react-icons/fa6";

const FONT_FAMILIES = [
  { label: "Inter / Sans", value: "Inter, ui-sans-serif, system-ui, sans-serif" },
  { label: "Arial", value: "Arial, Helvetica, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Times New Roman", value: '"Times New Roman", Times, serif' },
  { label: "Courier New", value: '"Courier New", Courier, monospace' },
  { label: "Trebuchet MS", value: '"Trebuchet MS", Helvetica, sans-serif' },
  { label: "Verdana", value: "Verdana, Geneva, sans-serif" },
];

const COLOR_SWATCHES = ["#111827", "#2563eb", "#16a34a", "#dc2626", "#9333ea", "#ea580c", "#64748b"];

const BlogImage = Node.create({
  name: "image",
  group: "block",
  draggable: true,
  atom: true,

  addAttributes() {
    return {
      src: { default: null },
      alt: { default: null },
      title: { default: null },
    };
  },

  parseHTML() {
    return [{ tag: "img[src]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["img", mergeAttributes(HTMLAttributes, { class: "my-6 max-w-full rounded-xl shadow-sm" })];
  },

});

const TextStyle = Mark.create({
  name: "textStyle",

  addAttributes() {
    return {
      color: {
        default: null,
        parseHTML: (element) => element.style.color || null,
        renderHTML: (attributes) => (attributes.color ? { style: `color: ${attributes.color}` } : {}),
      },
      fontFamily: {
        default: null,
        parseHTML: (element) => element.style.fontFamily || null,
        renderHTML: (attributes) => (attributes.fontFamily ? { style: `font-family: ${attributes.fontFamily}` } : {}),
      },
    };
  },

  parseHTML() {
    return [{ tag: "span", getAttrs: (element) => (element as HTMLElement).hasAttribute("style") && null }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["span", mergeAttributes(HTMLAttributes), 0];
  },
});

const Color = Extension.create({
  name: "color",
});

const FontFamily = Extension.create({
  name: "fontFamily",
});

const CharacterCount = Extension.create({
  name: "characterCount",
});

export type TiptapEditorProps = {
  error?: boolean;
  onChange: (html: string) => void;
  placeholder?: string;
  value: string;
};

type ToolbarButtonProps = {
  active?: boolean;
  children: React.ReactNode;
  disabled?: boolean;
  label: string;
  onClick: () => void;
};

type EditorStats = {
  characters: number;
  words: number;
};

function ToolbarButton({ active = false, children, disabled = false, label, onClick }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? "border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-200"
          : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
      }`}
    >
      {children}
    </button>
  );
}

function getEditorStats(editor: TiptapEditorInstance | null): EditorStats {
  if (!editor) return { characters: 0, words: 0 };

  const text = editor.state.doc.textContent.trim();

  return {
    characters: editor.state.doc.textContent.length,
    words: text ? text.split(/\s+/).length : 0,
  };
}

export default function TiptapEditor({ error = false, onChange, placeholder = "Start writing blog content...", value }: TiptapEditorProps) {
  const [isCodeView, setIsCodeView] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [htmlCode, setHtmlCode] = useState(value || "");
  const [stats, setStats] = useState<EditorStats>({ characters: 0, words: 0 });

  const extensions = useMemo(
    () => [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        link: {
          autolink: true,
          defaultProtocol: "https",
          HTMLAttributes: {
            rel: "noopener noreferrer",
            target: "_blank",
          },
          openOnClick: false,
          protocols: ["http", "https", "mailto"],
        },
      }),
      TextStyle,
      Color,
      FontFamily,
      BlogImage,
      CharacterCount,
    ],
    [],
  );

  const editor = useEditor({
    extensions,
    content: value || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "blog-tiptap-editor prose max-w-none focus:outline-none min-h-full w-full px-5 py-4 text-sm leading-7 text-slate-800 outline-none",
        "data-placeholder": placeholder,
      },
    },
    onCreate: ({ editor }) => {
      setStats(getEditorStats(editor));
    },
    onUpdate: ({ editor }) => {
      const nextHtml = editor.getHTML();
      setStats(getEditorStats(editor));
      if (!isCodeView) onChange(nextHtml);
    },
  });

  useEffect(() => {
    if (!editor || isCodeView) return;

    const currentHtml = editor.getHTML();
    if (value !== currentHtml) {
      editor.commands.setContent(value || "", { emitUpdate: false });
      queueMicrotask(() => setStats(getEditorStats(editor)));
    }
  }, [editor, isCodeView, value]);

  const formattingDisabled = isCodeView || !editor;

  const switchMode = () => {
    if (!editor) return;

    if (isCodeView) {
      editor.commands.setContent(htmlCode || "");
      const nextHtml = editor.getHTML();
      setStats(getEditorStats(editor));
      onChange(nextHtml);
      setHtmlCode(nextHtml);
      setIsCodeView(false);
      return;
    }

    setHtmlCode(editor.getHTML());
    setIsCodeView(true);
  };

  const setLink = () => {
    if (!editor) return;

    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Paste URL", previousUrl || "https://");

    if (url === null) return;
    if (!url.trim()) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };

  const addImage = () => {
    if (!editor) return;

    const src = window.prompt("Paste image URL", "https://");
    if (!src?.trim()) return;

    const alt = window.prompt("Image alt text", "") || "";
    editor.chain().focus().insertContent({ type: "image", attrs: { alt, src: src.trim() } }).run();
  };

  const changeHeading = (level: string) => {
    if (!editor) return;
    if (level === "paragraph") {
      editor.chain().focus().setParagraph().run();
      return;
    }

    editor.chain().focus().toggleHeading({ level: Number(level) as 1 | 2 | 3 | 4 | 5 | 6 }).run();
  };

  const currentHeading = editor
    ? ([1, 2, 3, 4, 5, 6].find((level) => editor.isActive("heading", { level }))?.toString() ?? "paragraph")
    : "paragraph";

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xl shadow-slate-100 transition-all ${
        error ? "border-rose-500" : "border-gray-300"
      } ${isFullscreen ? "absolute inset-0 z-40 h-full w-full bg-white" : "relative h-[620px] max-h-[80vh]"}`}
    >
      <div className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 backdrop-blur">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3">
          <ToolbarButton label="Undo" disabled={formattingDisabled || !editor?.can().undo()} onClick={() => editor?.chain().focus().undo().run()}>
            <FaUndo /> Undo
          </ToolbarButton>
          <ToolbarButton label="Redo" disabled={formattingDisabled || !editor?.can().redo()} onClick={() => editor?.chain().focus().redo().run()}>
            <FaRedo /> Redo
          </ToolbarButton>
          <ToolbarButton label={isCodeView ? "Switch to rich text" : "Switch to HTML code"} active={isCodeView} disabled={!editor} onClick={switchMode}>
            <FaCode /> {isCodeView ? "Rich Text" : "HTML Code"}
          </ToolbarButton>
          <ToolbarButton label={isFullscreen ? "Minimize editor" : "Maximize editor"} active={isFullscreen} onClick={() => setIsFullscreen((current) => !current)}>
            {isFullscreen ? <FaCompress /> : <FaExpand />} {isFullscreen ? "Minimize" : "Maximize"}
          </ToolbarButton>

          <label className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600">
            Font
            <select
              disabled={formattingDisabled}
              aria-label="Font family"
              className="cursor-pointer bg-transparent text-xs outline-none disabled:cursor-not-allowed disabled:opacity-40"
              defaultValue=""
              onChange={(event) => {
                if (!event.target.value) {
                  editor?.chain().focus().setMark("textStyle", { fontFamily: null }).run();
                  return;
                }
                editor?.chain().focus().setMark("textStyle", { fontFamily: event.target.value }).run();
              }}
            >
              <option value="">Default</option>
              {FONT_FAMILIES.map((font) => (
                <option key={font.value} value={font.value}>
                  {font.label}
                </option>
              ))}
            </select>
          </label>

          <label className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600">
            <FaPalette />
            <input
              type="color"
              disabled={formattingDisabled}
              aria-label="Text color"
              className="h-5 w-7 cursor-pointer rounded border-0 bg-transparent p-0 disabled:cursor-not-allowed disabled:opacity-40"
              defaultValue="#111827"
              onChange={(event) => editor?.chain().focus().setMark("textStyle", { color: event.target.value }).run()}
            />
          </label>
          <div className="flex items-center gap-1">
            {COLOR_SWATCHES.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Set text color ${color}`}
                disabled={formattingDisabled}
                onClick={() => editor?.chain().focus().setMark("textStyle", { color }).run()}
                className="h-6 w-6 cursor-pointer rounded-full border border-white shadow ring-1 ring-slate-200 transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-40"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>

          <label className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600">
            Heading
            <select
              disabled={formattingDisabled}
              aria-label="Heading level"
              value={currentHeading}
              onChange={(event) => changeHeading(event.target.value)}
              className="cursor-pointer bg-transparent text-xs outline-none disabled:cursor-not-allowed disabled:opacity-40"
            >
              <option value="paragraph">Paragraph</option>
              {[1, 2, 3, 4, 5, 6].map((level) => (
                <option key={level} value={level}>
                  H{level}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 p-3">
          <ToolbarButton label="Bold" active={Boolean(editor?.isActive("bold"))} disabled={formattingDisabled || !editor?.can().toggleBold()} onClick={() => editor?.chain().focus().toggleBold().run()}>
            <FaBold /> Bold
          </ToolbarButton>
          <ToolbarButton label="Italic" active={Boolean(editor?.isActive("italic"))} disabled={formattingDisabled || !editor?.can().toggleItalic()} onClick={() => editor?.chain().focus().toggleItalic().run()}>
            <FaItalic /> Italic
          </ToolbarButton>
          <ToolbarButton label="Bullet list" active={Boolean(editor?.isActive("bulletList"))} disabled={formattingDisabled} onClick={() => editor?.chain().focus().toggleBulletList().run()}>
            <FaListUl /> Bullet List
          </ToolbarButton>
          <ToolbarButton label="Ordered list" active={Boolean(editor?.isActive("orderedList"))} disabled={formattingDisabled} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>
            <FaListOl /> Ordered List
          </ToolbarButton>
          <ToolbarButton label="Add link" active={Boolean(editor?.isActive("link"))} disabled={formattingDisabled} onClick={setLink}>
            <FaLink /> Add Link
          </ToolbarButton>
          <ToolbarButton label="Add image" disabled={formattingDisabled} onClick={addImage}>
            <FaImage /> Add Image
          </ToolbarButton>
          <ToolbarButton label="Clear text color" disabled={formattingDisabled} onClick={() => editor?.chain().focus().setMark("textStyle", { color: null }).run()}>
            <FaMinus /> Clear Color
          </ToolbarButton>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden bg-gradient-to-b from-white to-slate-50">
        {isCodeView ? (
          <textarea
            value={htmlCode}
            onChange={(event) => setHtmlCode(event.target.value)}
            spellCheck={false}
            className="h-full w-full resize-none overflow-y-auto border-0 bg-slate-950 p-5 font-mono text-sm leading-7 text-slate-100 outline-none selection:bg-blue-500/40"
            aria-label="Raw HTML editor"
          />
        ) : (
          <div className="h-full overflow-y-auto">
            <EditorContent editor={editor} />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-500">
        <span>{isCodeView ? "HTML code view" : "Rich text view"}</span>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
          Word Count: {stats.words} · Character Count: {stats.characters}
        </span>
      </div>
    </div>
  );
}
