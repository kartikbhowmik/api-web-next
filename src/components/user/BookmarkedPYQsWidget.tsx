"use client"; // Required for click handlers

import Link from 'next/link';
import { FaFileLines, FaRegFolderOpen } from "react-icons/fa6";

const bookmarks = [
  { id: 10, type: 'bookmarked_pyq', question: 'Find the value of x if...', time: '1min' },
  { id: 1, type: 'bookmarked_pyq', question: 'If in a pattern CANE is Written as REDH ...', time: '4min' },
  { id: 6, type: 'bookmarked_pyq', question: 'Who is the founder of marya...', time: '30min' },
  { id: 3, type: 'bookmarked_pyq', question: 'Antonym of Pretencious...', time: '1h' },
  { id: 9, type: 'bookmarked_pyq', question: 'A dishonest shopkeeper sold a product...', time: '4d' },
];

export default function BookmarkedPYQsWidget({ onOpenDetails }: { onOpenDetails?: (data: any) => void }) {
  const isEmpty = bookmarks.length === 0;

  return (
    <div className="bg-white min-h-60 border border-orange-100 rounded-md overflow-hidden mb-4 md:mb-0">
      {/* Header */}
      <div className="bg-orange-100 p-4 font-medium text-gray-700 flex items-center justify-between">
        <h3 className="flex items-center gap-2">
          <FaFileLines /> Bookmarked PYQs
        </h3>
        <div className="">
          <Link href="/dashboard/bookmarked-pyqs" className="text-sm hover:text-blue-500">View All</Link>
        </div>
      </div>

      {/* Empty State */}
      {isEmpty ? (
        <div className="h-full flex flex-col items-center pt-14 text-gray-600">
          <FaRegFolderOpen className="text-4xl" />
          <span className="font-medium pt-1">Empty</span>
        </div>
      ) : (
        /* Content Table */
        <table className="text-gray-600 w-full text-left">
          <tbody>
            {bookmarks.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-gray-100 transition duration-200 cursor-pointer border-b border-gray-50 last:border-0"
                onClick={() => onOpenDetails?.(item)}
              >
                <td className="p-2 px-4 truncate max-w-[200px] md:max-w-xs">
                  {item.question}
                </td>
                <td className="text-right px-4 text-sm text-gray-400 whitespace-nowrap">
                  {item.time}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}