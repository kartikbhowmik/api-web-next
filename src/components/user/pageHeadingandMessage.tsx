"use client";
import { useSearchParams } from "next/navigation";
import { useSidebar } from "@/app/context/SidebarContext";
import { FaArrowRight } from "react-icons/fa";

interface PageHeadProps {
  userName: string;
  pageName: string;
  children: React.ReactNode;
}

export default function PageHead({ userName, pageName, children }: PageHeadProps) {
  const { toggle } = useSidebar();
  const searchParams = useSearchParams();
  const isAlreadyLoggedIn = searchParams.get("already_logged_in") === "true";

  const hour = new Date().getHours();
  const greeting =
    hour >= 5 && hour < 12
      ? "Good Morning"
      : hour >= 12 && hour < 17
        ? "Good Afternoon"
        : hour >= 17 && hour < 21
          ? "Good Evening"
          : "Good Night";

  return (
    <div className="mb-8 flex items-center justify-between">
      <button onClick={toggle} className="md:hidden bg-gray-300 w-8 h-8 rounded-md flex items-center justify-center transition hover:text-orange-400">
        <FaArrowRight />
      </button>

      <div className="hidden md:block text-base text-orange-600">
        <p>
          {isAlreadyLoggedIn ? (
            <>
              You already logged in, <b>{userName}</b>.
            </>
          ) : (
            <>
              {greeting || "Hello"}, <b>{userName}</b>. Welcome to Solved PYQs.
            </>
          )}
        </p>
      </div>

      <h2 className="text-lg text-gray-700 font-bold flex items-center gap-2">
        {pageName} {children}
      </h2>
    </div>
  );
}
