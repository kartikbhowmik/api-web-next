"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import axios from "axios";
import { FaGoogle } from "react-icons/fa";
import { extractApiError } from "@/lib/api-client";

const LoginForm = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const isRegistered = searchParams.get("registered") === "true";
  const isPasswordReset = searchParams.get("reset") === "true";
  const isLoggedOut = searchParams.get("logged_out") === "true";
  const isAuthRequired = searchParams.get("auth") === "required";

  const [formData, setFormData] = useState({
    emailOrUserid: "",
    password: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isDisabled = useMemo(
    () => isSubmitting || !formData.emailOrUserid.trim() || !formData.password.trim(),
    [formData.emailOrUserid, formData.password, isSubmitting]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await axios.post("/api/v1/user/login", formData);
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      const parsedError = extractApiError(error);
      setErrorMessage(parsedError.message);

      if (parsedError.errors.length) {
        const nextFieldErrors = parsedError.errors.reduce<Record<string, string>>((acc, item) => {
          if (item.field) {
            acc[item.field] = item.message;
          }
          return acc;
        }, {});
        setFieldErrors(nextFieldErrors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex items-center justify-center">
        <div className="w-full max-w-5xl bg-white rounded-2xl shadow-none md:shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-gray-100 md:border-none">
          <div className="hidden md:flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-600 p-10">
            <div className="relative w-full h-64 lg:h-80">
              <Image
                src="https://solvedpyqs.s3.ap-south-1.amazonaws.com/public/imgs/development/login.png"
                alt="Login Illustration"
                fill
                className="object-contain drop-shadow-2xl"
                sizes="50vw"
                priority
              />
            </div>
          </div>

          <div className="p-8 sm:p-12">
            {isRegistered && (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm font-medium">
                Registration completed! Please login to your account.
              </div>
            )}

            {isPasswordReset && (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm font-medium">
                Password updated successfully. Please login with your new password.
              </div>
            )}

            {isLoggedOut && (
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm font-medium">
                You have been logged out successfully.
              </div>
            )}

            {isAuthRequired && (
              <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm font-medium">
                You have to Logged in
              </div>
            )}

            {errorMessage && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm font-medium">
                {errorMessage}
              </div>
            )}

            <h2 className="text-3xl font-bold text-gray-800 mb-2">Welcome Back 👋</h2>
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
                {fieldErrors.emailOrUserid && (
                  <p className="mt-2 text-xs text-red-600">{fieldErrors.emailOrUserid}</p>
                )}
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
                {fieldErrors.password && <p className="mt-2 text-xs text-red-600">{fieldErrors.password}</p>}
              </div>

              <button
                type="submit"
                disabled={isDisabled}
                className="cursor-pointer w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
              >
                {isSubmitting ? "Logging in..." : "Login"}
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
