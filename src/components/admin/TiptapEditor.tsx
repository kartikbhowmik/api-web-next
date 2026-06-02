"use client";

import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Toolbar from "./Toolbar";

export type TiptapEditorProps = {
  error?: boolean;
  onChange: (html: string) => void;
  placeholder?: string;
  value: string;
};

export default function TiptapEditor({ error = false, onChange, placeholder = "Start writing blog content...", value }: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: {
          autolink: true,
          defaultProtocol: "https",
          openOnClick: false,
          protocols: ["http", "https", "mailto"],
        },
      }),
    ],
    content: value || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "blog-tiptap-editor min-h-[360px] w-full px-4 py-3 text-sm leading-7 text-slate-800 outline-none",
        "data-placeholder": placeholder,
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;

    const currentHtml = editor.getHTML();
    if (value !== currentHtml) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  return (
    <div className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${error ? "border-rose-500" : "border-gray-300"}`}>
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
