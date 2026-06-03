"use client";

import { useMemo, useRef } from "react";
import JoditEditor from "jodit-react";

export type JoditFreeEditorProps = {
  error?: boolean;
  onChange: (html: string) => void;
  placeholder?: string;
  value: string;
};

const EDITOR_BUTTONS = [
  "source",
  "|",
  "bold",
  "italic",
  "underline",
  "strikethrough",
  "eraser",
  "|",
  "font",
  "fontsize",
  "brush",
  "paragraph",
  "|",
  "ul",
  "ol",
  "outdent",
  "indent",
  "align",
  "|",
  "link",
  "image",
  "video",
  "table",
  "hr",
  "|",
  "undo",
  "redo",
  "|",
  "find",
  "preview",
  "fullsize",
] as const;

export default function JoditFreeEditor({ error = false, onChange, placeholder = "Start writing blog content...", value }: JoditFreeEditorProps) {
  const editor = useRef(null);

  const config = useMemo(
    () => ({
      askBeforePasteFromWord: false,
      askBeforePasteHTML: false,
      beautyHTML: true,
      buttons: [...EDITOR_BUTTONS],
      buttonsMD: [...EDITOR_BUTTONS],
      buttonsSM: [...EDITOR_BUTTONS],
      buttonsXS: ["bold", "italic", "ul", "ol", "link", "image", "source", "fullsize"],
      cleanHTML: {
        fillEmptyParagraph: false,
        removeEmptyElements: false,
      },
      defaultActionOnPaste: "insert_as_html" as const,
      disablePlugins: ["powered-by-jodit"],
      height: "100%",
      iframe: false,
      imageDefaultWidth: 300,
      language: "en",
      minHeight: 620,
      placeholder,
      readonly: false,
      removeButtons: ["about"],
      showCharsCounter: true,
      showStatusbar: true,
      showWordsCounter: true,
      spellcheck: true,
      toolbarAdaptive: false,
      toolbarSticky: false,
      uploader: {
        insertImageAsBase64URI: false,
      },
    }),
    [placeholder],
  );

  return (
    <div className={`blog-jodit-editor h-full min-h-[620px] overflow-hidden rounded-2xl border bg-white shadow-sm ${error ? "border-rose-500" : "border-slate-200"}`}>
      <JoditEditor
        ref={editor}
        value={value}
        config={config}
        onBlur={(nextContent) => onChange(nextContent)}
        onChange={(nextContent) => onChange(nextContent)}
      />
    </div>
  );
}
