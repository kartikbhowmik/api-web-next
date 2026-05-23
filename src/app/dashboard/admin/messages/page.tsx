import {
  FaEnvelope,
  FaReply,
  FaExclamationCircle,
  FaRegTrashAlt,
  FaRegEdit,
  FaEye,
  FaArrowLeft,
  FaArrowRight,
  FaSearch,
  FaSync,
} from "react-icons/fa";
import { MdMarkEmailUnread } from "react-icons/md";

const cards = [
  { label: "All", value: "96", icon: FaEnvelope, colorClass: "text-blue-500" },
  {
    label: "New",
    value: "16",
    icon: MdMarkEmailUnread,
    colorClass: "text-purple-500",
  },
  {
    label: "Replied",
    value: "54",
    icon: FaReply,
    colorClass: "text-emerald-500",
  },
  {
    label: "Spam",
    value: "05",
    icon: FaExclamationCircle,
    colorClass: "text-amber-500",
  },
  {
    label: "Trash",
    value: "21",
    icon: FaRegTrashAlt,
    colorClass: "text-red-500",
  },
];

export default function MessagesAdminPage() {
  return (
    <section>
      
      {/* Cards */}
      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.label}
              className="group min-w-[220px] flex-none cursor-pointer rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl sm:min-w-0 sm:flex-auto sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                {/* Applied static class variable directly */}
                <h2
                  className={`text-sm font-medium ${item.colorClass} group-hover:text-orange-500`}
                >
                  {item.label}
                </h2>
                <Icon
                  className={`text-lg ${item.colorClass} transition-transform duration-300 group-hover:scale-110 group-hover:text-orange-500`}
                />
              </div>
              <p
                className={`text-2xl font-bold ${item.colorClass} transition-colors duration-300 group-hover:text-orange-500`}
              >
                {item.value}
              </p>
            </article>
          );
        })}
      </div>

      {/* Messages Table */}
      <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm min-h-72 mt-8">
        {/* Filter and Search Section Start */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:gap-3 sm:overflow-visible sm:px-0">
            <button className="h-8 border border-blue-500 text-blue-500 bg-blue-500 text-white transition-colors duration-300 rounded cursor-pointer flex items-center justify-center px-4 font-semibold">All</button>
            <button className="h-8 border border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-white transition-colors duration-300 rounded cursor-pointer flex items-center justify-center px-4 font-semibold">New</button>
            <button className="h-8 border border-emerald-500 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-colors duration-300 rounded cursor-pointer flex items-center justify-center px-4 font-semibold">Replied</button>
            <button className="h-8 border border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-white transition-colors duration-300 rounded cursor-pointer flex items-center justify-center px-4 font-semibold">Spam</button>
            <button className="h-8 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors duration-300 rounded cursor-pointer flex items-center justify-center px-4 font-semibold">Trash</button>
            <button className="w-8 h-8 border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white transition-colors duration-300 rounded cursor-pointer flex items-center justify-center"><FaSync /></button>
          </div>
          <div className="flex w-full items-center justify-center lg:w-auto">
            <input type="text" className="h-9 w-full min-w-0 border-2 border-black px-3 py-0.5 text-black outline-none placeholder:text-black sm:px-4 lg:w-72" placeholder="Search..."/>
            <button className="flex h-9 w-9 cursor-pointer items-center justify-center bg-black font-semibold text-white hover:bg-gray-600"><FaSearch /></button>
          </div>
        </div>
        {/* Filter and Search Section End */}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-[900px] w-full border-2 border-collapse border-slate-300 text-sm">
          <thead className="bg-orange-200 text-slate-800">
            <tr>
              <th className="p-2 border border-slate-300 text-center">
                Serial&nbsp;No.
              </th>
              <th className="p-2 border border-slate-300 text-left">
                Full Name
              </th>
              <th className="p-2 border border-slate-300 text-left">Email</th>
              <th className="p-2 border border-slate-300 text-left">Subject</th>
              <th className="p-2 border border-slate-300 text-left">Message</th>
              <th className="p-2 border border-slate-300 text-left">File</th>
              <th className="px-4 py-2 border border-slate-300 text-left">
                Status
              </th>
              <th className="p-2 border border-slate-300 text-center">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {/* Row 1 */}
            <tr className="hover:bg-slate-200 transition-colors duration-150">
              <td className="p-2 border border-slate-300 text-center">01</td>
              <td className="p-2 border border-slate-300 text-left">
                Kartik&nbsp;Bhowmik
              </td>
              <td className="p-2 border border-slate-300 text-left">
                kartikbhowmik158@gmail.com
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Feedback
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Your&nbsp;Course&nbsp;is&nbsp;awesome.
              </td>
              <td className="p-2 border border-slate-300 text-left text-purple-700 cursor-pointer hover:underline">
                file1.png
              </td>
              <td className="p-2 border border-slate-300 text-left text-purple-700 font-normal">
                New
              </td>
              <td className="p-2 border border-slate-300 text-center">
                <button
                  className="pr-3 text-emerald-600 hover:text-emerald-800 cursor-pointer"
                  title="Read Message"
                >
                  <FaEye />
                </button>&nbsp;<button
                  className="pr-3 text-blue-700 hover:font-bold cursor-pointer"
                  title="Edit"
                >
                  <FaRegEdit />
                </button>&nbsp;<button
                  className="text-red-700 hover:font-bold cursor-pointer"
                  title="Delete"
                >
                  <FaRegTrashAlt />
                </button>
              </td>
            </tr>
            {/* Row 2 */}
            <tr className="hover:bg-slate-200 transition-colors duration-150">
              <td className="p-2 border border-slate-300 text-center">02</td>
              <td className="p-2 border border-slate-300 text-left">
                Rohit Sharma
              </td>
              <td className="p-2 border border-slate-300 text-left">
                rohitsharma@gmail.com
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Feedback
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Your Course is awesome.
              </td>
              <td className="p-2 border border-slate-300 text-left text-green-700 cursor-pointer hover:underline">
                ---
              </td>
              <td className="p-2 border border-slate-300 text-left text-green-700 font-normal">
                Replied
              </td>
              <td className="p-2 border border-slate-300 text-center">
                <button
                  className="pr-3 text-emerald-600 hover:text-emerald-800 cursor-pointer"
                  title="Read Message"
                >
                  <FaEye />
                </button>
                <button
                  className="pr-3 text-blue-700 hover:font-bold cursor-pointer"
                  title="Edit"
                >
                  <FaRegEdit />
                </button>
                <button
                  className="text-red-700 hover:font-bold cursor-pointer"
                  title="Delete"
                >
                  <FaRegTrashAlt />
                </button>
              </td>
            </tr>
            {/* Row 3 */}
            <tr className="hover:bg-slate-200 transition-colors duration-150">
              <td className="p-2 border border-slate-300 text-center">03</td>
              <td className="p-2 border border-slate-300 text-left">
                Hitesh Choudhary
              </td>
              <td className="p-2 border border-slate-300 text-left">
                hiteshchoudhary@gmail.com
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Feedback
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Your Course is awesome.
              </td>
              <td className="p-2 border border-slate-300 text-left text-yellow-500 cursor-pointer hover:underline">
                file2.pdf
              </td>
              <td className="p-2 border border-slate-300 text-left text-yellow-500 font-normal">
                Spam
              </td>
              <td className="p-2 border border-slate-300 text-center">
                <button
                  className="pr-3 text-emerald-600 hover:text-emerald-800 cursor-pointer"
                  title="Read Message"
                >
                  <FaEye />
                </button>
                <button
                  className="pr-3 text-blue-700 hover:font-bold cursor-pointer"
                  title="Edit"
                >
                  <FaRegEdit />
                </button>
                <button
                  className="text-red-700 hover:font-bold cursor-pointer"
                  title="Delete"
                >
                  <FaRegTrashAlt />
                </button>
              </td>
            </tr>
            {/* Row 4 */}
            <tr className="hover:bg-slate-200 transition-colors duration-150">
              <td className="p-2 border border-slate-300 text-center">04</td>
              <td className="p-2 border border-slate-300 text-left">
                Piyush Garg
              </td>
              <td className="p-2 border border-slate-300 text-left">
                piyushgarg@gmail.com
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Payment Failure
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Unable to make payment
              </td>
              <td className="p-2 border border-slate-300 text-left text-red-500 cursor-pointer hover:underline">
                screenshot.jpg
              </td>
              <td className="p-2 border border-slate-300 text-left text-red-500 font-normal">
                Trash
              </td>
              <td className="p-2 border border-slate-300 text-center">
                <button
                  className="pr-3 text-emerald-600 hover:text-emerald-800 cursor-pointer"
                  title="Read Message"
                >
                  <FaEye />
                </button>
                <button
                  className="pr-3 text-blue-700 hover:font-bold cursor-pointer"
                  title="Edit"
                >
                  <FaRegEdit />
                </button>
                <button
                  className="text-red-700 hover:font-bold cursor-pointer"
                  title="Delete"
                >
                  <FaRegTrashAlt />
                </button>
              </td>
            </tr>
            {/* Row 5 */}
            <tr className="hover:bg-slate-200 transition-colors duration-150">
              <td className="p-2 border border-slate-300 text-center">05</td>
              <td className="p-2 border border-slate-300 text-left">
                Ananya Sen
              </td>
              <td className="p-2 border border-slate-300 text-left">
                ananyasen@example.com
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Course Inquiry
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Is JavaScript required for this Next.js track?
              </td>
              <td className="p-2 border border-slate-300 text-left text-purple-700 cursor-pointer hover:underline">
                syllabus.pdf
              </td>
              <td className="p-2 border border-slate-300 text-left text-purple-700 font-normal">
                New
              </td>
              <td className="p-2 border border-slate-300 text-center">
                <button
                  className="pr-3 text-emerald-600 hover:text-emerald-800 cursor-pointer"
                  title="Read Message"
                >
                  <FaEye />
                </button>
                <button
                  className="pr-3 text-blue-700 hover:font-bold cursor-pointer"
                  title="Edit"
                >
                  <FaRegEdit />
                </button>
                <button
                  className="text-red-700 hover:font-bold cursor-pointer"
                  title="Delete"
                >
                  <FaRegTrashAlt />
                </button>
              </td>
            </tr>
            {/* Row 6 */}
            <tr className="hover:bg-slate-200 transition-colors duration-150">
              <td className="p-2 border border-slate-300 text-center">06</td>
              <td className="p-2 border border-slate-300 text-left">
                Vikram Malhotra
              </td>
              <td className="p-2 border border-slate-300 text-left">
                vikram.m@gmail.com
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Refund Status
              </td>
              <td className="p-2 border border-slate-300 text-left">
                When will my duplicate transaction be refunded?
              </td>
              <td className="p-2 border border-slate-300 text-left text-green-700 cursor-pointer hover:underline">
                ---
              </td>
              <td className="p-2 border border-slate-300 text-left text-green-700 font-normal">
                Replied
              </td>
              <td className="p-2 border border-slate-300 text-center">
                <button
                  className="pr-3 text-emerald-600 hover:text-emerald-800 cursor-pointer"
                  title="Read Message"
                >
                  <FaEye />
                </button>
                <button
                  className="pr-3 text-blue-700 hover:font-bold cursor-pointer"
                  title="Edit"
                >
                  <FaRegEdit />
                </button>
                <button
                  className="text-red-700 hover:font-bold cursor-pointer"
                  title="Delete"
                >
                  <FaRegTrashAlt />
                </button>
              </td>
            </tr>
            {/* Row 7 */}
            <tr className="hover:bg-slate-200 transition-colors duration-150">
              <td className="p-2 border border-slate-300 text-center">07</td>
              <td className="p-2 border border-slate-300 text-left">
                Sarah Jenkins
              </td>
              <td className="p-2 border border-slate-300 text-left">
                sarah.j@outlook.com
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Promo Offers
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Get cryptocurrency access fast completely safe.
              </td>
              <td className="p-2 border border-slate-300 text-left text-yellow-500 cursor-pointer hover:underline">
                ---
              </td>
              <td className="p-2 border border-slate-300 text-left text-yellow-500 font-normal">
                Spam
              </td>
              <td className="p-2 border border-slate-300 text-center">
                <button
                  className="pr-3 text-emerald-600 hover:text-emerald-800 cursor-pointer"
                  title="Read Message"
                >
                  <FaEye />
                </button>
                <button
                  className="pr-3 text-blue-700 hover:font-bold cursor-pointer"
                  title="Edit"
                >
                  <FaRegEdit />
                </button>
                <button
                  className="text-red-700 hover:font-bold cursor-pointer"
                  title="Delete"
                >
                  <FaRegTrashAlt />
                </button>
              </td>
            </tr>
            {/* Row 8 */}
            <tr className="hover:bg-slate-200 transition-colors duration-150">
              <td className="p-2 border border-slate-300 text-center">08</td>
              <td className="p-2 border border-slate-300 text-left">
                Kabir Das
              </td>
              <td className="p-2 border border-slate-300 text-left">
                kabirdas@gmail.com
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Certificate Mistake
              </td>
              <td className="p-2 border border-slate-300 text-left">
                My surname is misspelled on the final completion file.
              </td>
              <td className="p-2 border border-slate-300 text-left text-purple-700 cursor-pointer hover:underline">
                id_proof.jpg
              </td>
              <td className="p-2 border border-slate-300 text-left text-purple-700 font-normal">
                New
              </td>
              <td className="p-2 border border-slate-300 text-center">
                <button
                  className="pr-3 text-emerald-600 hover:text-emerald-800 cursor-pointer"
                  title="Read Message"
                >
                  <FaEye />
                </button>
                <button
                  className="pr-3 text-blue-700 hover:font-bold cursor-pointer"
                  title="Edit"
                >
                  <FaRegEdit />
                </button>
                <button
                  className="text-red-700 hover:font-bold cursor-pointer"
                  title="Delete"
                >
                  <FaRegTrashAlt />
                </button>
              </td>
            </tr>
            {/* Row 9 */}
            <tr className="hover:bg-slate-200 transition-colors duration-150">
              <td className="p-2 border border-slate-300 text-center">09</td>
              <td className="p-2 border border-slate-300 text-left">
                Meera Patel
              </td>
              <td className="p-2 border border-slate-300 text-left">
                meera.patel@yahoo.com
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Corporate Portal
              </td>
              <td className="p-2 border border-slate-300 text-left">
                We want a custom package for our team of 15 engineers.
              </td>
              <td className="p-2 border border-slate-300 text-left text-green-700 cursor-pointer hover:underline">
                proposal_doc.pdf
              </td>
              <td className="p-2 border border-slate-300 text-left text-green-700 font-normal">
                Replied
              </td>
              <td className="p-2 border border-slate-300 text-center">
                <button
                  className="pr-3 text-emerald-600 hover:text-emerald-800 cursor-pointer"
                  title="Read Message"
                >
                  <FaEye />
                </button>
                <button
                  className="pr-3 text-blue-700 hover:font-bold cursor-pointer"
                  title="Edit"
                >
                  <FaRegEdit />
                </button>
                <button
                  className="text-red-700 hover:font-bold cursor-pointer"
                  title="Delete"
                >
                  <FaRegTrashAlt />
                </button>
              </td>
            </tr>
            {/* Row 10 */}
            <tr className="hover:bg-slate-200 transition-colors duration-150">
              <td className="p-2 border border-slate-300 text-center">10</td>
              <td className="p-2 border border-slate-300 text-left">
                David Miller
              </td>
              <td className="p-2 border border-slate-300 text-left">
                davidm@example.com
              </td>
              <td className="p-2 border border-slate-300 text-left">
                Broken Link
              </td>
              <td className="p-2 border border-slate-300 text-left">
                The video stream for Module 4 throws a 404 error code.
              </td>
              <td className="p-2 border border-slate-300 text-left text-red-500 cursor-pointer hover:underline">
                ---
              </td>
              <td className="p-2 border border-slate-300 text-left text-red-500 font-normal">
                Trash
              </td>
              <td className="p-2 border border-slate-300 text-center">
                <button
                  className="pr-3 text-emerald-600 hover:text-emerald-800 cursor-pointer"
                  title="Read Message"
                >
                  <FaEye />
                </button>
                <button
                  className="pr-3 text-blue-700 hover:font-bold cursor-pointer"
                  title="Edit"
                >
                  <FaRegEdit />
                </button>
                <button
                  className="text-red-700 hover:font-bold cursor-pointer"
                  title="Delete"
                >
                  <FaRegTrashAlt />
                </button>
              </td>
            </tr>
          </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap flex-col gap-3 pt-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs text-slate-600 sm:text-sm">Showing <b>10</b> Records <b>(01 to 10)</b> out-of <b>96</b> Records</span>
          </div>
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:justify-center sm:gap-3 sm:overflow-visible sm:px-0 text-sm">
            <button className="bg-white hover:bg-orange-500 duration-300 transition-colors cursor-pointer text-orange-500 hover:text-white border border-orange-400 rounded h-8 w-8 flex-none flex items-center justify-center font-semibold"><FaArrowLeft /></button>
            <button className="bg-orange-500 duration-300 transition-colors cursor-pointer text-white border border-orange-400 rounded h-8 w-8 flex-none flex items-center justify-center font-semibold">1</button>
            <button className="bg-white hover:bg-orange-500 duration-300 transition-colors cursor-pointer text-orange-500 hover:text-white border border-orange-400 rounded h-8 w-8 flex-none flex items-center justify-center font-semibold">2</button>
            <button className="bg-white hover:bg-orange-500 duration-300 transition-colors cursor-pointer text-orange-500 hover:text-white border border-orange-400 rounded h-8 w-8 flex-none flex items-center justify-center font-semibold">3</button>
            <button className="bg-white hover:bg-orange-500 duration-300 transition-colors cursor-pointer text-orange-500 hover:text-white border border-orange-400 rounded h-8 w-8 flex-none flex items-center justify-center font-semibold">4</button>
            <button className="bg-white hover:bg-orange-500 duration-300 transition-colors cursor-pointer text-orange-500 hover:text-white border border-orange-400 rounded h-8 w-8 flex-none flex items-center justify-center font-semibold">5</button>
            <button className="bg-white hover:bg-orange-500 duration-300 transition-colors cursor-pointer text-orange-500 hover:text-white border border-orange-400 rounded h-8 w-8 flex-none flex items-center justify-center font-semibold">6</button>
            <button className="bg-white hover:bg-orange-500 duration-300 transition-colors cursor-pointer text-orange-500 hover:text-white border border-orange-400 rounded h-8 w-8 flex-none flex items-center justify-center font-semibold">7</button>
            <button className="bg-white hover:bg-orange-500 duration-300 transition-colors cursor-pointer text-orange-500 hover:text-white border border-orange-400 rounded h-8 w-8 flex-none flex items-center justify-center font-semibold">8</button>
            <button className="bg-white hover:bg-orange-500 duration-300 transition-colors cursor-pointer text-orange-500 hover:text-white border border-orange-400 rounded h-8 w-8 flex-none flex items-center justify-center font-semibold">9</button>
            <button className="bg-white hover:bg-orange-500 duration-300 transition-colors cursor-pointer text-orange-500 hover:text-white border border-orange-400 rounded h-8 w-8 flex-none flex items-center justify-center font-semibold">10</button>
            <button className="bg-white hover:bg-orange-500 duration-300 transition-colors cursor-pointer text-orange-500 hover:text-white border border-orange-400 rounded h-8 w-8 flex-none flex items-center justify-center font-semibold"><FaArrowRight /></button>
          </div>
        </div>
        {/* Pagination End */}
      </div>
    </section>
  );
}
