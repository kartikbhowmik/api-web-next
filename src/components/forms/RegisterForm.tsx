"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import axios from "axios";
import { FaGoogle } from "react-icons/fa";
import { extractApiError } from "@/lib/api-client";

const RegistrationForm = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isDisabled = useMemo(
    () => isSubmitting || !formData.fullName.trim() || !formData.email.trim(),
    [formData.email, formData.fullName, isSubmitting]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await axios.post("/api/v1/user/register", {
        fullname: formData.fullName,
        email: formData.email,
      });

      const token = response.data?.data?.token;

      if (!token) {
        setErrorMessage("Unable to continue registration. Please request OTP again.");
        return;
      }

      router.push(`/user/register/otp-verification/${token}`);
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
          <div className="hidden md:flex flex-col items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-600 p-10">
            <div className="relative w-full h-64 lg:h-80">
              <Image
                src="https://solvedpyqs.s3.ap-south-1.amazonaws.com/public/imgs/development/register.png"
                alt="Registration Illustration"
                fill
                className="object-contain drop-shadow-2xl"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            </div>
            <p className="text-white/80 mt-6 text-center font-medium">
              Start your journey to success today.
            </p>
          </div>

          <div className="p-8 sm:p-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Join Solved PYQs 👋</h2>
            <p className="text-gray-500 mb-8">Create your account now!</p>

            {errorMessage && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <input
                  type="text"
                  id="fullName"
                  placeholder=" "
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="peer w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  required
                />
                <label
                  htmlFor="fullName"
                  suppressHydrationWarning
                  className="absolute left-4 top-3 text-gray-400 transition-all pointer-events-none bg-white px-1
                  peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-600
                  peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:text-sm peer-[:not(:placeholder-shown)]:text-blue-600"
                >
                  Full Name
                </label>
                {fieldErrors.fullname && <p className="mt-2 text-xs text-red-600">{fieldErrors.fullname}</p>}
              </div>

              <div className="relative">
                <input
                  type="email"
                  id="email"
                  placeholder=" "
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="peer w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  required
                />
                <label
                  htmlFor="email"
                  suppressHydrationWarning
                  className="absolute left-4 top-3 text-gray-400 transition-all pointer-events-none bg-white px-1
                  peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-600
                  peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:text-sm peer-[:not(:placeholder-shown)]:text-blue-600"
                >
                  Email ID
                </label>
                {fieldErrors.email && <p className="mt-2 text-xs text-red-600">{fieldErrors.email}</p>}
              </div>

              <button
                type="submit"
                disabled={isDisabled}
                className="cursor-pointer w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
              >
                {isSubmitting ? "Sending OTP..." : "GET OTP"}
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
                <span className="font-medium text-gray-700">Continue with Google</span>
              </button>

              <div className="flex justify-center text-sm mt-4">
                <p className="text-gray-500">
                  Already have an account?{" "}
                  <Link href="/user/login" className="text-blue-600 font-semibold hover:underline">
                    Login
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrationForm;
