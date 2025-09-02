"use client";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const isAuthPage = pathname === "/signin" || pathname === "/signup";

  useEffect(() => {
    if (!isAuthPage && status === "unauthenticated") {
      router.push("/signin");
    }
  }, [status, router, isAuthPage]);

  if (!isAuthPage && status === "loading") {
    return <div>Loading...</div>; // loader when checking session
  }

  if (!isAuthPage && status === "unauthenticated") {
    // Return null until redirect finishes
    return null;
  }

  return <>{children}</>;
}