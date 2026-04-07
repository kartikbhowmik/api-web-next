import Link from 'next/link';
import { FaBlog } from "react-icons/fa"; // react-icons/fa
import { FaRegFolderOpen } from "react-icons/fa6"; // react-icons/fa6

const bookmarkedBlogs = [
  { id: 1, title: 'Percentage Class 1', href: '/', time: '1min' },
  { id: 2, title: 'Venn Diagram Class 1', href: '/', time: '4min' },
  { id: 3, title: 'History Class 1', href: '/', time: '2hr' },
  { id: 4, title: 'Tense Class 2', href: '/', time: '1d' },
  { id: 5, title: 'Voice Class 1', href: '/', time: '4d' },
];

export default function BookmarkedBlogsWidget() {
  const isEmpty = bookmarkedBlogs.length === 0;

  return (
    <div className="bg-white min-h-60 border border-orange-100 rounded-md overflow-hidden mb-4 md:mb-0">
      {/* Header */}
      <div className="bg-orange-100 p-4 font-medium text-gray-700 flex items-center justify-between">
        <h3 className="flex items-center gap-2">
          <FaBlog /> Bookmarked Blogs
        </h3>
        <Link 
          href="/dashboard/bookmarked-blogs" 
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
            {bookmarkedBlogs.map((blog) => (
              <tr
                key={blog.id}
                className="hover:bg-gray-100 transition duration-200 cursor-pointer border-b border-gray-50 last:border-0"
              >
                <td className="p-0">
                  <Link href={blog.href} className="block p-2 px-4 w-full h-full">
                    {blog.title}
                  </Link>
                </td>
                <td className="text-right px-4 text-sm text-gray-400 whitespace-nowrap">
                  {blog.time}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}