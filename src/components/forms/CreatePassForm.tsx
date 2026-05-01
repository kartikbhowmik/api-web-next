"use client";

import { useMemo, useState } from "react";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { extractApiError } from "@/lib/api-client";

interface CreatePasswordProps {
  token: string;
  flow: "register" | "forgot-password";
}

const CreatePasswordForm = ({ token, flow }: CreatePasswordProps) => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDisabled = useMemo(
    () => isSubmitting || !formData.password.trim() || !formData.confirmPassword.trim(),
    [formData.confirmPassword, formData.password, isSubmitting]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match. Please check again.");
      return;
    }

    setIsSubmitting(true);

    try {
      const endpoint =
        flow === "register"
          ? "/api/v1/user/register/create-password"
          : "/api/v1/user/forgot-password/create-password";

      await axios.post(endpoint, {
        token,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      const successParam = flow === "register" ? "registered=true" : "reset=true";
      router.push(`/user/login?${successParam}`);
    } catch (apiError) {
      const parsedError = extractApiError(apiError);
      setError(parsedError.message);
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
                src="https://solvedpyqs.s3.ap-south-1.amazonaws.com/public/imgs/development/my-password-pana.png"
                alt="Create Password Illustration"
                fill
                className="object-contain drop-shadow-xl"
                sizes="50vw"
                priority
              />
            </div>
          </div>

          <div className="p-8 sm:p-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Create a Password</h2>
            <p className="text-gray-500 mb-8">
              {flow === "register"
                ? "Set a password to complete your registration"
                : "Set your new password to continue"}
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <input
                  type="password"
                  id="password"
                  placeholder=" "
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className={`peer w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 transition-all ${
                    error ? "border-red-500 focus:ring-red-100" : "border-gray-300 focus:ring-blue-500"
                  }`}
                  required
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

              <div className="relative">
                <input
                  type="password"
                  id="confirmPassword"
                  placeholder=" "
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className={`peer w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 transition-all ${
                    error ? "border-red-500 focus:ring-red-100" : "border-gray-300 focus:ring-blue-500"
                  }`}
                  required
                />
                <label
                  htmlFor="confirmPassword"
                  suppressHydrationWarning
                  className="absolute left-4 top-3 text-gray-400 transition-all pointer-events-none bg-white px-1
                  peer-focus:-top-2.5 peer-focus:text-sm peer-focus:text-blue-600
                  peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:text-sm"
                >
                  Confirm Password
                </label>
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 flex items-center gap-2">
                  <span>⚠️</span> {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isDisabled}
                className="cursor-pointer  w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
              >
                {isSubmitting ? "Saving..." : flow === "register" ? "Create & Register" : "Reset Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePasswordForm;
