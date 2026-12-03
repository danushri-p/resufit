"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useUser } from "@/lib/auth/useUser";

const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 py-2.5 font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const PRIMARY = `${BASE} bg-indigo-600 text-white shadow-sm hover:-translate-y-px hover:bg-indigo-700 active:translate-y-0 dark:text-stone-50`;
const SECONDARY = `${BASE} text-stone-900 ring-1 ring-stone-300 hover:bg-stone-100`;

/** "Log in" and "Get started free", or "Open ResuFit" for someone already signed in. */
export function LandingAuthLinks({ size = "default" }: { size?: "default" | "large" }) {
  const { user } = useUser();
  const large = size === "large" ? "min-h-13 px-7 text-base" : "text-sm";

  if (user) {
    return (
      <Link href="/home" className={`${PRIMARY} ${large}`}>
        Open ResuFit
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    );
  }
  return (
    <>
      <Link href="/login" className={`${SECONDARY} ${large}`}>
        Log in
      </Link>
      <Link href="/signup" className={`${PRIMARY} ${large}`}>
        Get started free
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </>
  );
}
