"use client"; // Required for useState and click handlers

import { useState } from 'react';
import Link from 'next/link';
import { FaChartLine } from "react-icons/fa";
import { FaRegFolderOpen } from "react-icons/fa6";

const activities = [
  { id: 17, type: 'bookmarked_pyq', label: 'Bookmarked a PYQ', time: '1min', details: 'You saved a Previous Year Question for later review.' },
  { id: null, type: 'changed_prof_pic', label: 'Changed Profile Image', time: '4min', details: 'Your profile picture was successfully updated.' },
  { id: 10, type: 'liked_cmt', label: 'Liked a Comment', time: '30min', details: 'You liked a helpful comment on the discussion board.' },
  { id: 17, type: 'send_mess', label: 'Send a Message', time: '1h', details: 'Message sent to User ID 17.' },
  { id: 1, type: 'purchased_pyqs', label: 'Purchased a PYQ set', time: '4d', details: 'Transaction complete for the 2023 Question Bank.' },
];

export default function ActivitiesWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<any>(null);

  const openModal = (activity: any) => {
    setSelectedActivity(activity);
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setSelectedActivity(null);
  };

  return (
    <>
      <div className="bg-white min-h-60 border border-orange-100 rounded-md overflow-hidden mb-4 md:mb-0">
        {/* Header */}
        <div className="bg-orange-100 p-4 font-medium text-gray-700 flex items-center justify-between">
          <h3 className="flex items-center gap-2"><FaChartLine /> My Activities</h3>
          <Link href="/dashboard/my-activities" className="text-sm hover:text-blue-500">View All</Link>
        </div>

        {/* Table */}
        <table className="text-gray-600 w-full text-left">
          <tbody>
            {activities.map((item, index) => (
              <tr
                key={index}
                className="hover:bg-gray-100 transition duration-200 cursor-pointer border-b border-gray-50 last:border-0"
                onClick={() => openModal(item)}
              >
                <td className="p-2 px-4">{item.label}</td>
                <td className="text-right px-4 text-sm text-gray-400">{item.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- Modal Popup --- */}
      {isOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center">
          {/* Backdrop */}
          <div
            onClick={closeModal}
            className="absolute inset-0 bg-black/40 backdrop-blur-md transition-opacity"
          ></div>

          {/* Modal Box */}
          <div className="relative bg-white md:rounded-2xl shadow-2xl w-full h-full md:w-[70%] md:h-[70%] animate-in fade-in zoom-in duration-300 overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-xl font-bold text-gray-800">
                {selectedActivity?.label}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-red-500 text-3xl leading-none"
              >
                &times;
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto h-[calc(100%-70px)]">
              <div className="text-gray-600 leading-relaxed">
                <p className="font-semibold text-orange-500 mb-2">Activity Details:</p>
                <p>{selectedActivity?.details}</p>
                
                <ul className="mt-4 space-y-2 list-disc list-inside text-sm">
                  <li><strong>Type:</strong> {selectedActivity?.type}</li>
                  <li><strong>Time:</strong> {selectedActivity?.time} ago</li>
                  {selectedActivity?.id && <li><strong>Reference ID:</strong> {selectedActivity?.id}</li>}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}