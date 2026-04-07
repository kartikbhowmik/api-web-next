"use client";

import Link from 'next/link';
import { FaThumbsUp } from "react-icons/fa"; // react-icons/fa
import { FaRegFolderOpen } from "react-icons/fa6"; // react-icons/fa6

const likedItems = [
  { id: 10, type: 'liked_cmt', text: 'Find the value of x if...', time: '1min' },
  { id: 10, type: 'liked_cmt', text: 'If in a pattern CANE is Written as REDH ...', time: '4min' },
  { id: 10, type: 'liked_cmt', text: 'Who is the founder of marya...', time: '30min' },
  { id: 10, type: 'liked_cmt', text: 'Antonym of Pretencious...', time: '1h' },
  { id: 10, type: 'liked_cmt', text: 'A dishonest shopkeeper sold a product...', time: '4d' },
];

export default function YouLikedWidget({ onOpenDetails }: { onOpenDetails?: (data: any) => void }) {
  const isEmpty = likedItems.length === 0;

  return (
    <div className="bg-white min-h-60 border border-orange-100 rounded-md overflow-hidden mb-4 md:mb-0">
      {/* Header */}
      <div className="bg-orange-100 p-4 font-medium text-gray-700 flex items-center justify-between">
        <h3 className="flex items-center gap-2">
          <FaThumbsUp /> You Liked
        </h3>
        <Link 
          href="/dashboard/you-liked" 
          className="text-sm hover:text-blue-500 transition-colors"
        >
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
            {likedItems.map((item, index) => (
              <tr
                key={index}
                className="hover:bg-gray-100 transition duration-200 cursor-pointer border-b border-gray-50 last:border-0"
                onClick={() => onOpenDetails?.(item)}
              >
                <td className="p-2 px-4 truncate max-w-[200px] md:max-w-xs">
                  {item.text}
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