"use client";

import { useState, useRef } from "react";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { extractApiError } from "@/lib/api-client";

interface OtpFormProps {
  token: string;
  flow: "register" | "forgot-password";
}

const OtpVerificationForm = ({ token, flow }: OtpFormProps) => {
  const router = useRouter();
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return;
    const newOtp = [...otp];
    newOtp[index] = element.value.substring(element.value.length - 1);
    setOtp(newOtp);

    if (element.value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" || e.key === "Delete") {
      if (!otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const data = e.clipboardData.getData("text").slice(0, 6);
    if (!/^\d+$/.test(data)) return;
    const newOtp = data.split("");
    setOtp([...newOtp, ...new Array(6 - newOtp.length).fill("")]);
    const nextIndex = data.length < 6 ? data.length : 5;
    inputRefs.current[nextIndex]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    const finalOtp = otp.join("");
    if (finalOtp.length !== 6) {
      setErrorMessage("Please enter a valid 6-digit OTP.");
      return;
    }

    setIsSubmitting(true);

    try {
      const endpoint =
        flow === "register" ? "/api/v1/user/register/otp-verify" : "/api/v1/user/forgot-password/otp-verify";

      const response = await axios.post(endpoint, {
        token,
        otp: finalOtp,
      });

      const nextToken = response.data?.data?.token || token;
      const nextRoute =
        flow === "register"
          ? `/user/register/create-password/${nextToken}`
          : `/user/forgot-password/create-password/${nextToken}`;

      router.push(nextRoute);
    } catch (error) {
      const parsedError = extractApiError(error);
      setErrorMessage(parsedError.message);

      if (axios.isAxiosError(error)) {
        const attemptsLeft = error.response?.data?.data?.attemptsLeft;
        if (typeof attemptsLeft === "number") {
          setInfoMessage(`Attempts remaining: ${attemptsLeft}`);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex items-center justify-center">
        <div className="w-full max-w-5xl bg-white rounded-2xl shadow-none md:shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-gray-100 md:border-none">
          <div className="hidden md:flex flex-row-reverse items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-600 p-10">
            <div className="relative w-full h-64 lg:h-80">
              <Image
                src="https://solvedpyqs.s3.ap-south-1.amazonaws.com/public/imgs/development/otp-verify.png"
                alt="OTP Verification"
                fill
                className="object-contain drop-shadow-xl"
                sizes="50vw"
                priority
              />
            </div>
          </div>

          <div className="p-8 sm:p-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Verify Your OTP</h2>
            <p className="text-gray-500 mb-8">We sent a 6-digit code to your registered email.</p>

            {errorMessage && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {errorMessage}
              </div>
            )}
            {infoMessage && (
              <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
                {infoMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex flex-wrap items-center justify-center md:justify-between gap-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    type="text"
                    maxLength={1}
                    value={digit}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    onChange={(e) => handleChange(e.target, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onPaste={handlePaste}
                    onFocus={(e) => e.target.select()}
                    className="w-14 h-14 text-center text-2xl font-extrabold text-slate-900 bg-slate-200 border border-transparent rounded outline-none focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="cursor-pointer w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
              >
                {isSubmitting ? "Verifying..." : "Verify"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OtpVerificationForm;
