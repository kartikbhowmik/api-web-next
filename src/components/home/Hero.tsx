"use client";

import { useState } from "react";
import Link from "next/link";
import { FaYoutube } from "react-icons/fa";

const Hero = () => {
  const [showVideo, setShowVideo] = useState(false);

  return (
    <>
      {/* Hero Section */}
      <section className="min-h-[90vh] flex items-center justify-center bg-orange-50 px-4">
        <div className="text-center max-w-3xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-orange-500 mb-4">
            Master Exams with Previous Year Questions
          </h1>

          <p className="text-gray-700 text-base sm:text-lg mb-6 leading-relaxed">
            Prepare smarter and boost your confidence with carefully curated
            previous year questions. Understand exam patterns, practice real
            questions, and improve your performance with structured learning
            designed for competitive exams.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/pyqs"
              className="inline-block bg-orange-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-orange-600 transition duration-300"
            >
              Get Started
            </Link>
            
            <button
              onClick={() => setShowVideo(true)}
              className="flex items-center gap-2 bg-gray-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-black transition duration-300 cursor-pointer"
            >
              <FaYoutube className="text-xl" /> Demo
            </button>
          </div>
        </div>
      </section>

      {/* Demo Video Popup */}
      {showVideo && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl aspect-video bg-black shadow-2xl rounded-lg overflow-hidden">
            <iframe
              className="w-full h-full"
              src="https://www.youtube.com/embed/pERZpUPHBFI?si=HZPtgjkXj6XKeNPu"
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>

          <button
            onClick={() => setShowVideo(false)}
            className="fixed bottom-8 right-8 bg-red-500 hover:bg-red-600 text-white px-6 py-2 font-bold rounded-full shadow-lg transition-all z-[110] cursor-pointer"
          >
            Close Video
          </button>
        </div>
      )}
    </>
  );
};

export default Hero;