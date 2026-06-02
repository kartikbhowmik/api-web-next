"use client"

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Toolbar from './Toolbar'

export default function TiptapEditor() {
  const editor = useEditor({
    extensions: [StarterKit],
    content: '<p>Start typing here... ✍️</p>',
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML() // This string contains your raw HTML data
      console.log('Save this string to your database:', html)
    },
  })

  // Function to simulate saving on demand (e.g., clicking a submit button)
  const handleSave = () => {
    if (editor) {
      const finalHtml = editor.getHTML()
      alert(`Sent to API: ${finalHtml}`)
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto border border-gray-300 rounded-md shadow-sm">
      {/* 1. Toolbar section */}
      <Toolbar editor={editor} />
      
      {/* 2. Text editing area */}
      <div className="p-4 min-h-[200px]">
        <EditorContent editor={editor} />
      </div>

      {/* 3. Action bar */}
      <div className="flex justify-end p-2 bg-gray-50 border-t border-gray-200 rounded-b-md">
        <button 
          onClick={handleSave}
          className="bg-green-600 text-white text-sm px-4 py-2 rounded font-medium hover:bg-green-700 transition"
        >
          Save Content
        </button>
      </div>
    </div>
  )
}
