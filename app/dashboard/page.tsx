"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Dashboard from "@/michiraku/components/Dashboard";
import { firebaseAuthService } from "@/services/auth/firebaseAuthService";

export default function DashboardPage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let active = true;
    const unsubscribe = firebaseAuthService.subscribe((user) => {
      if (!active) return;

      if (!user) {
        router.replace("/setup");
        return;
      }

      setCheckingAuth(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [router]);

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-[#526d7f]">Verifying your Firebase account...</p>
      </main>
    );
  }

  return <Dashboard />;
}
