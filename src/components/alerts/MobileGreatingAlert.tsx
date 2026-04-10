"use client";

import { useSearchParams } from "next/navigation";

interface MobileGreetingProps {
  userName: string;
}

export default function MobileGreeting({ userName }: MobileGreetingProps) {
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
    <div className="md:hidden text-base text-orange-600 mb-6">
      <p>
        {isAlreadyLoggedIn ? (
          <>
            You already logged in, <b>{userName}</b>.
          </>
        ) : (
          <>
            {greeting}, <b>{userName}</b>. Welcome to Solved PYQs.
          </>
        )}
      </p>
    </div>
  );
}
