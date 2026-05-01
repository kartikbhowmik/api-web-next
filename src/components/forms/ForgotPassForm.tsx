"use client";

import { useMemo, useState } from "react";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { extractApiError } from "@/lib/api-client";

const ForgotPassForm = () => {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const isDisabled = useMemo(() => isSubmitting || !identifier.trim(), [identifier, isSubmitting]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldError(null);
    setIsSubmitting(true);

    try {
      const response = await axios.post("/api/v1/user/forgot-password", {
        emailOrUserId: identifier,
      });

      const token = response.data?.data?.token;

      if (!token) {
        setErrorMessage("Unable to continue. Please request OTP again.");
        return;
      }

      router.push(`/user/forgot-password/otp-verification/${token}`);
    } catch (error) {
      const parsedError = extractApiError(error);
      setErrorMessage(parsedError.message);

      const validationFieldError = parsedError.errors.find((item) => item.field === "emailOrUserId");
      if (validationFieldError) {
        setFieldError(validationFieldError.message);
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
                src="https://solvedpyqs.s3.ap-south-1.amazonaws.com/public/imgs/development/reset-pass.png"
                alt="Password Recovery Illustration"
                fill
                className="object-contain drop-shadow-xl"
                sizes="50vw"
                priority
              />
            </div>
          </div>

          <div className="p-8 sm:p-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Recover your Password</h2>
            <p className="text-gray-500 mb-8">Reset your password using registered email ID</p>

            {errorMessage && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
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
                {fieldError && <p className="mt-2 text-xs text-red-600">{fieldError}</p>}
              </div>

              <button
                type="submit"
                disabled={isDisabled}
                className="cursor-pointer w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
              >
                {isSubmitting ? "Sending OTP..." : "GET OTP"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassForm;
