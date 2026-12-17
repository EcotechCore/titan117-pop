import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { Suspense } from "react";

import { portal } from "@/lib/convex";

/** The number of open alerts beside "Alerts" (decided 17 Dec 2026). */
async function AlertCount() {
  const alerts = await portal.alerts().catch(() => null);
  if (!alerts?.length) return null;
  return (
    <span
      className="rounded-full bg-[#b3261e] px-1.5 text-xs font-medium text-white"
      aria-label={`${alerts.length} open alerts`}
    >
      {alerts.length}
    </span>
  );
}

// Every portal screen: the menu, with the number of open alerts. Data streams in (cache components).
export default function PortalLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f6f8] text-[#1f1f24]">
      <header className="flex items-center gap-6 border-b border-black/5 bg-white px-6 py-3">
        <span className="font-semibold">Titan117 portal</span>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/errors" className="hover:text-[#3a86ff]">
            Errors
          </Link>
          <Link href="/alerts" className="flex items-center gap-1.5 hover:text-[#3a86ff]">
            Alerts
            <Suspense>
              <AlertCount />
            </Suspense>
          </Link>
          <Link href="/audit" className="hover:text-[#3a86ff]">
            Audit
          </Link>
        </nav>
        <div className="ml-auto">
          <UserButton />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 p-6">
        <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
