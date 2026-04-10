"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation"; // 1. Import hook
import { FaGoogle } from "react-icons/fa";
import { useRouter } from "next/navigation";
import axios from "axios";

const LoginForm = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  // 2. Check for the 'registered' flag in the URL
  const isRegistered = searchParams.get("registered") === "true";

  const [formData, setFormData] = useState({
    emailOrUserid: "",
    password: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // call login api 
    axios.post("/api/v1/user/login", formData).then((response) => {
      console.log(response)
    }).catch((error) => {
      console.log(error)
    })

    // If successful:
    // router.push("/dashboard");
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex items-center justify-center">
        <div className="w-full max-w-5xl bg-white rounded-2xl shadow-none md:shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-gray-100 md:border-none">
          
          {/* Left Image Section */}
          <div className="hidden md:flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-600 p-10">
            <div className="relative w-full h-64 lg:h-80">
              <Image
                src="/assets/imgs/dev/login.png"
                alt="Login Illustration"
                fill
                className="object-contain drop-shadow-2xl"
                sizes="50vw"
                priority
              />
            </div>
          </div>

          {/* Right Form Section */}
          <div className="p-8 sm:p-12">
            {/* 3. Success Message UI */}
            {isRegistered && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-500">
                <div className="bg-green-500 text-white rounded-full min-w-[20px] h-5 flex items-center justify-center text-[10px] font-bold">
                  ✓
                </div>
                <p className="text-green-700 text-sm font-medium">
                  Registration completed! Please login to your account.
                </p>
              </div>
            )}

            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Welcome Back 👋
            </h2>
            <p className="text-gray-500 mb-8">Login to continue learning</p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <input
                  type="text"
                  id="emailOrUserid"
                  placeholder=" "
                  value={formData.emailOrUserid}
                  onChange={(e) => setFormData({ ...formData, emailOrUserid: e.target.value })}
                  className="peer w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
                <label
                  htmlFor="emailOrUserid"
                  suppressHydrationWarning
                  className="absolute left-4 top-3 text-gray-400 transition-all pointer-events-none bg-white px-1
                  peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-600
                  peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:text-sm"
                >
                  Email or User ID
                </label>
              </div>

              <div className="relative">
                <input
                  type="password"
                  id="password"
                  placeholder=" "
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="peer w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
                <label
                  htmlFor="password"
                  suppressHydrationWarning
                  className="absolute left-4 top-3 text-gray-400 transition-all pointer-events-none bg-white px-1
                  peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-600
                  peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:text-sm"
                >
                  Password
                </label>
              </div>

              <button
                type="submit"
                className="cursor-pointer w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
              >
                Login
              </button>

              <div className="flex items-center gap-3">
                <div className="flex-grow h-px bg-gray-200"></div>
                <span className="text-gray-400 text-sm">OR</span>
                <div className="flex-grow h-px bg-gray-200"></div>
              </div>

              <button
                type="button"
                className="cursor-pointer w-full flex items-center justify-center gap-3 border border-gray-300 py-3 rounded-lg hover:bg-gray-50 transition active:bg-gray-100"
              >
                <FaGoogle className="text-red-500" />
                <span className="font-medium text-gray-700">Login with Google</span>
              </button>

              <div className="flex justify-between text-sm mt-4">
                <Link href="/user/register" className="text-blue-600 hover:underline font-medium">
                  Create Account
                </Link>
                <Link href="/user/forgot-password" className="text-blue-600 hover:underline font-medium">
                  Forgot Password?
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;