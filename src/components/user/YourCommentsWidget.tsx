"use client";

import Link from 'next/link';
import { FaComments } from "react-icons/fa";
import { FaRegFolderOpen } from "react-icons/fa6";

const comments = [
  { id: 10, type: 'send_cmt', text: 'How to Bookmark a class...', time: '1min' },
  { id: 10, type: 'send_cmt', text: 'If in a pattern CANE is Written as REDH ...', time: '4min' },
  { id: 10, type: 'send_cmt', text: 'Who is the founder of marya...', time: '30min' },
  { id: 10, type: 'send_cmt', text: 'Antonym of Pretencious...', time: '1h' },
  { id: 10, type: 'send_cmt', text: 'A dishonest shopkeeper sold a product...', time: '4d' },
];

export default function YourCommentsWidget({ onOpenDetails }: { onOpenDetails?: (data: any) => void }) {
  // Toggle this to true to see the "Empty" state
  const isEmpty = comments.length === 0;

  return (
    <div className="bg-white min-h-60 border border-orange-100 rounded-md overflow-hidden mb-4 md:mb-0">
      {/* Header */}
      <div className="bg-orange-100 p-4 font-medium text-gray-700 flex items-center justify-between">
        <h3 className="flex items-center gap-2">
          <FaComments /> Your Comments
        </h3>
        <Link href="/dashboard/your-comments" className="text-sm hover:text-blue-500 transition-colors">
          View All
        </Link>
      </div>

      {isEmpty ? (
        /* Empty State */
        <div className="h-full flex flex-col items-center pt-14 text-gray-600">
          <FaRegFolderOpen className="text-4xl" />
          <span className="font-medium pt-1">Empty</span>
        </div>
      ) : (
        /* Content Table */
        <table className="text-gray-600 w-full text-left">
          <tbody>
            {comments.map((comment, index) => (
              <tr
                key={index}
                className="hover:bg-gray-100 transition duration-200 cursor-pointer border-b border-gray-50 last:border-0"
                onClick={() => onOpenDetails?.(comment)}
              >
                <td className="p-2 px-4 truncate max-w-[200px] md:max-w-xs">
                  {comment.text}
                </td>
                <td className="text-right px-4 text-sm text-gray-400 whitespace-nowrap">
                  {comment.time}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}