import Link from 'next/link';
import { FaCartArrowDown } from "react-icons/fa"; // react-icons/fa
import { FaRegFolderOpen } from "react-icons/fa6"; // react-icons/fa6

const purchasedSets = [
  { id: 1, name: 'SSC GD', icon: '📘', href: '#' },
  { id: 2, name: 'SSC GD', icon: '📘', href: '#' },
  { id: 3, name: 'SSC GD', icon: '📘', href: '#' },
];

export default function PurchasedSetsWidget() {
  const isEmpty = purchasedSets.length === 0;

  return (
    <div className="bg-white min-h-60 border border-orange-100 rounded-md overflow-hidden mb-4 md:mb-0">
      {/* Header */}
      <div className="bg-orange-100 p-4 font-medium text-gray-700 flex items-center justify-between">
        <h3 className="flex items-center gap-2">
          <FaCartArrowDown /> Purchased PYQ Sets
        </h3>
        <Link 
          href="/dashboard/purchased-pyq-sets" 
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
        /* Grid Container */
        <div className="flex flex-wrap gap-2 md:gap-4 items-center justify-center pt-10 px-4 pb-6">
          {purchasedSets.map((set) => (
            <div
              key={set.id}
              className="bg-gray-100 shadow-md border border-transparent hover:border-gray-500 transition duration-300 p-4 rounded-md md:mt-2 min-w-[100px]"
            >
              <Link href={set.href} className="block text-center">
                <div className="text-3xl">{set.icon}</div>
                <h4 className="font-medium mt-2 text-sm md:text-base text-gray-800">
                  {set.name}
                </h4>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}