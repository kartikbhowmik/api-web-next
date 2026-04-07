"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

const ForgotPassForm= () => {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Recovery Email:", identifier);
    const token = 'ed6yeujd-jdjg'

    // Redirect to OTP verification page
    router.push(`/user/forgot-password/otp-verification/${token}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex items-center justify-center">
        <div className="w-full max-w-5xl bg-white rounded-2xl shadow-none md:shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-gray-100 md:border-none">
          
          {/* Left Image Section */}
          <div className="hidden md:flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-600 p-10">
            <div className="relative w-full h-64 lg:h-80">
              <Image
                src="/assets/imgs/dev/reset-pass.png" // Ensure this exists in your public folder
                alt="Password Recovery Illustration"
                fill
                className="object-contain drop-shadow-xl"
                sizes="50vw"
                priority
              />
            </div>
          </div>

          {/* Right Form Section */}
          <div className="p-8 sm:p-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Recover your Password
            </h2>
            <p className="text-gray-500 mb-8">
              Reset your password using registered email ID
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email / User ID */}
              <div className="relative">
                <input
                  type="text"
                  id="email"
                  placeholder=" "
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="peer w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  required
                />
                <label
                  htmlFor="email"
                  suppressHydrationWarning
                  className="absolute left-4 top-3 text-gray-400 transition-all pointer-events-none bg-white px-1
                  peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-600
                  peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:text-sm"
                >
                  Email or User ID
                </label>
              </div>

              {/* Get OTP Button */}
              <button
                type="submit"
                className="cursor-pointer w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
              >
                GET OTP
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassForm;