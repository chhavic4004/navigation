"use client";

import { useEffect, useState } from "react";
import Conversation from "@/michiraku/components/Conversation";
import Features from "@/michiraku/components/Features";
import Hero from "@/michiraku/components/Hero";

export default function HomePage() {
  const [largeText, setLargeText] = useState(false);
  useEffect(() => {
    const change = (event: Event) => setLargeText((event as CustomEvent<boolean>).detail);
    window.addEventListener("michi-text-size", change);
    return () => window.removeEventListener("michi-text-size", change);
  }, []);
  return (
    <div data-name="MichiRaku landing page" className={largeText ? "michiraku-root michi-large-text bg-white text-[#102c49] antialiased" : "michiraku-root bg-white text-[#102c49] antialiased"}>
      <Hero />
      <Features />
      <Conversation />
    </div>
  );
}
