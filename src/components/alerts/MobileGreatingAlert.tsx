"use client";

import { useState, useEffect } from "react";

interface MobileGreetingProps {
  userName: string;
}

export default function MobileGreeting({ userName }: MobileGreetingProps) {
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    const hour = new Date().getHours();
    
    if (hour >= 5 && hour < 12) {
      setGreeting("Good Morning");
    } else if (hour >= 12 && hour < 17) {
      setGreeting("Good Afternoon");
    } else if (hour >= 17 && hour < 21) {
      setGreeting("Good Evening");
    } else {
      setGreeting("Good Night");
    }
  }, []);

  // Prevent flash of empty content during hydration
  if (!greeting) return null;

  return (
    <div className="md:hidden text-base text-orange-600 mb-6">
      <p>
        {greeting}, <b>{userName}</b>. Welcome to Solved PYQs.
      </p>
    </div>
  );
}