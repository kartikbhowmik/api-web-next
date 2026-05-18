'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FaCheckCircle, FaInstagram, FaLink, FaRupeeSign, FaVideo, FaWhatsapp } from 'react-icons/fa';

type PyqInfoData = {
  metaData: { title: string; slug: string; description: string };
  thumbnail: string;
  demoVdo: string;
  freeTrialable: boolean;
  trialDays: number;
  crossPrice: number;
  price: number;
  content: string;
};

type Props = {
  pyqInfo: PyqInfoData;
};

export default function PyqInfoInteractive({ pyqInfo }: Props) {
  const [isToastVisible, setIsToastVisible] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [showFixedBottomCta, setShowFixedBottomCta] = useState(true);
  const [currentUrl, setCurrentUrl] = useState('');
  const endOfInfoRef = useRef<HTMLDivElement | null>(null);

  const demoVideoUrl = useMemo(() => `https://www.youtube.com/embed/${encodeURIComponent(pyqInfo.demoVdo)}`, [pyqInfo.demoVdo]);
  const shareWhatsappUrl = useMemo(() => `https://wa.me/?text=${encodeURIComponent(currentUrl)}`, [currentUrl]);

  useEffect(() => {
    setCurrentUrl(window.location.href);

    const observer = new IntersectionObserver(([entry]) => setShowFixedBottomCta(!entry.isIntersecting), { threshold: 0.2 });
    if (endOfInfoRef.current) observer.observe(endOfInfoRef.current);

    return () => observer.disconnect();
  }, []);

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
      } else {
        const temp = document.createElement('textarea');
        temp.value = window.location.href;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setIsToastVisible(true);
      window.setTimeout(() => setIsToastVisible(false), 2200);
    } catch {
      setIsToastVisible(true);
      window.setTimeout(() => setIsToastVisible(false), 2200);
    }
  };

  return (
    <div className="bg-gray-100">
      <div className="bg-white max-w-7xl mx-auto lg:rounded-3xl lg:my-10 lg:shadow-lg lg:border-t-8 lg:border-t-purple-800 px-6 py-8 flex flex-col lg:flex-row gap-4">
        <div className="lg:hidden">
          <div className="my-4 rounded-md overflow-hidden border border-black">
            <Image className="block w-full" src={pyqInfo.thumbnail} alt="thumbnail" width={1200} height={675} unoptimized />
          </div>

          <div className="mb-4">
            <button onClick={() => setIsVideoOpen(true)} className="bg-slate-600 hover:bg-orange-400 shadow-md transition-all duration-300 py-2 px-4 rounded text-white font-semibold text-sm block mx-auto cursor-pointer"><FaVideo className="inline-block mr-1" /> Demo Video</button>
          </div>

          <div className={`fixed bottom-0 inset-x-0 w-screen bg-slate-100 border-t-2 border-t-slate-300 px-4 py-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] z-40 transition-transform duration-300 ${showFixedBottomCta ? 'translate-y-0' : 'translate-y-full'} lg:hidden`}>
            {pyqInfo.freeTrialable ? (
              <div className="bg-green-300 py-1 text-center rounded-md mb-2">
                <p>Claim your free trial now</p>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <div className="text-slate-700">
                <del>{pyqInfo.crossPrice}</del><br />
                <span><FaRupeeSign aria-hidden="true" className="inline" /> <span className="text-2xl font-bold">{pyqInfo.price}</span> /month</span>
              </div>
              <button className="bg-orange-500 hover:bg-orange-400 transition-all duration-200 p-2 rounded-md text-white font-semibold cursor-pointer">{pyqInfo.freeTrialable ? 'Claim Now' : 'Buy Now'}</button>
            </div>
          </div>
        </div>

        <div className="lg:basis-[70%] px-4">
          <p className="sr-only">{pyqInfo.metaData.description}</p>

          <div className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 w-fit transition-all duration-500 ${isToastVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
            <div className="flex items-center gap-3 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-2xl">
              <FaCheckCircle className="text-green-400 text-lg" />
              <span className="text-sm font-medium">Link copied successfully!</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-4">
              <a href={shareWhatsappUrl} target="_blank" rel="noopener noreferrer" className="group w-8 h-8 flex items-center justify-center rounded-full bg-green-200 hover:bg-green-500 transition-all duration-300 shadow-md cursor-pointer"><FaWhatsapp className="text-green-600 group-hover:text-white" /></a>
              <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" className="group w-8 h-8 flex items-center justify-center rounded-full bg-pink-200 hover:bg-pink-500 transition-all duration-300 shadow-md cursor-pointer"><FaInstagram className="text-pink-600 group-hover:text-white" /></a>
              <button onClick={handleCopyLink} className="group w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-800 transition-all duration-300 shadow-md cursor-pointer"><FaLink className="text-gray-600 group-hover:text-white" /></button>
            </div>
            <h1 className="text-lg text-slate-600 font-bold">{pyqInfo.metaData.title}</h1>
          </div>

          <div dangerouslySetInnerHTML={{ __html: pyqInfo.content }} />
          <div ref={endOfInfoRef} className="h-1" />

          <div className={`mt-4 bg-slate-100 border-t-2 border-t-slate-300 px-4 py-3 lg:hidden ${showFixedBottomCta ? 'hidden' : 'block'}`}>
            {pyqInfo.freeTrialable ? (
              <div className="bg-green-300 py-1 text-center rounded-md mb-2"><p>Claim your free trial now</p></div>
            ) : null}
            <div className="flex items-center justify-between">
              <div className="text-slate-700">
                <del>{pyqInfo.crossPrice}</del><br />
                <span><FaRupeeSign aria-hidden="true" className="inline" /> <span className="text-2xl font-bold">{pyqInfo.price}</span> /month</span>
              </div>
              <button className="bg-orange-500 hover:bg-orange-400 transition-all duration-200 p-2 rounded-md text-white font-semibold cursor-pointer">{pyqInfo.freeTrialable ? 'Claim Now' : 'Buy Now'}</button>
            </div>
          </div>
        </div>

        <div className="hidden lg:block lg:basis-[30%] h-fit">
          <div className="aspect-video bg-gray-200 mb-6 border-2 border-black overflow-hidden rounded-md shadow-md">
            <iframe className="w-full h-full" src={demoVideoUrl} allowFullScreen title="Demo video" />
          </div>
          <div className="overflow-hidden shadow-md border-2 border-orange-400 rounded-md">
            {pyqInfo.freeTrialable ? (
              <div className="bg-orange-400"><p className="text-white font-semibold p-2 text-center">Claim your {pyqInfo.trialDays} Days free trial now</p></div>
            ) : null}
            <div><Image className="w-full" src={pyqInfo.thumbnail} alt="Thumbnail" width={1200} height={675} unoptimized /></div>
            <div className="text-slate-600 flex px-2 py-4 items-end justify-between border-t border-orange-300">
              <div><del>{pyqInfo.crossPrice}</del><br /><span><FaRupeeSign aria-hidden="true" className="inline" /> <span className="text-2xl font-bold">{pyqInfo.price}</span> /month</span></div>
              <div><button className="bg-orange-500 hover:bg-orange-400 py-2 px-4 font-semibold rounded-sm text-white cursor-pointer">{pyqInfo.freeTrialable ? 'Claim Now' : 'Buy Now'}</button></div>
            </div>
          </div>
        </div>
      </div>

      {isVideoOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="w-full max-w-3xl bg-slate-200 rounded-xl shadow-lg p-4 scale-100 animate-in zoom-in-95 duration-300">
            <div className="aspect-video bg-gray-200 border-2 border-black overflow-hidden rounded-md shadow-md">
              <iframe className="w-full h-full" src={demoVideoUrl} allowFullScreen title="Demo video popup" />
            </div>
            <button onClick={() => setIsVideoOpen(false)} className="mt-3 bg-red-400 py-2 px-4 rounded-md text-white font-semibold ml-auto block cursor-pointer">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
