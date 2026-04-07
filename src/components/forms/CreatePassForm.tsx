"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface CreatePasswordProps {
  token: string;
}

const CreatePasswordForm = ({ token }: CreatePasswordProps) => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  
  // State to hold the error message
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); // Clear previous errors

    // Validation logic
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match. Please check again.");
      return;
    }

    console.log("Submitting for Token:", token);
    
    // If successful:
    router.push("/user/login?registered=true");
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex items-center justify-center">
        <div className="w-full max-w-5xl bg-white rounded-2xl shadow-none md:shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-gray-100 md:border-none">
          
          {/* Left Image Section */}
          <div className="hidden md:flex flex-row-reverse items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-600 p-10">
            <div className="relative w-full h-64 lg:h-80">
              <Image
                src="/assets/imgs/dev/my-password-pana.png"
                alt="Create Password Illustration"
                fill
                className="object-contain drop-shadow-xl"
                sizes="50vw"
                priority
              />
            </div>
          </div>

          {/* Right Form Section */}
          <div className="p-8 sm:p-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Create a Password</h2>
            <p className="text-gray-500 mb-8">Set a password to complete your registration</p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Password */}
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

              {/* Confirm Password */}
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

              {/* Inline Error Message */}
              {error && (
                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 flex items-center gap-2 animate-shake">
                  <span>⚠️</span> {error}
                </div>
              )}

              <button
                type="submit"
                className="cursor-pointer  w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
              >
                Create & Register
              </button>

              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <p className="text-gray-600 text-sm leading-relaxed">
                  Kindly remember your password so that you can login to <strong>Solved PYQs</strong>.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePasswordForm;