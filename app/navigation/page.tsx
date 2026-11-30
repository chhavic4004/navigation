"use client";
import { Suspense } from "react";
import IndoorNavigation from "@/michiraku/components/IndoorNavigation";
export default function NavigationPage() {
  return (
    <Suspense fallback={<p className="michiraku-root p-8 text-sm text-[#526d7f]">Loading navigation…</p>}>
      <IndoorNavigation />
    </Suspense>
  );
}
