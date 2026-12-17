"use client";

import { SignOutButton } from "@clerk/nextjs";

// Convex refused (not staff, or the second factor is older than ten minutes), or it can't be reached.
export default function PortalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md space-y-3 rounded-xl bg-white p-6 text-sm">
      <h1 className="text-lg font-semibold">This screen couldn&apos;t load</h1>
      <p className="text-zinc-600">
        The portal checks your second factor again before it shows any data. If you signed in more than ten
        minutes ago, sign out and sign in again. If that doesn&apos;t help, your account may not have staff
        access.
      </p>
      <div className="flex gap-2">
        <button onClick={reset} className="btn-action">
          Try again
        </button>
        <SignOutButton redirectUrl="/sign-in">
          <button className="btn-quiet">Sign out</button>
        </SignOutButton>
      </div>
    </div>
  );
}
