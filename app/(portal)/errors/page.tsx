import Link from "next/link";

import { portal, view } from "@/lib/convex";
import { ago } from "@/lib/format";

import { AlertBadge } from "../alert-badge";

// Error reports grouped by signature (decisions §22, §45.5), most recent first.
export default async function ErrorsPage() {
  await view("errors");
  const groups = await portal.groups();
  // eslint-disable-next-line react-hooks/purity -- a server render's own time, for "5 min ago"
  const now = Date.now();
  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">Errors</h1>
      {groups.length === 0 ? (
        <p className="rounded-xl bg-white p-6 text-sm text-zinc-500">No error reports yet.</p>
      ) : (
        <table className="w-full overflow-hidden rounded-xl bg-white text-sm">
          <thead className="text-left text-xs text-zinc-500">
            <tr className="border-b border-black/5">
              <th className="px-4 py-2 font-medium">Error</th>
              <th className="px-4 py-2 font-medium">Where</th>
              <th className="px-4 py-2 text-right font-medium">Reports</th>
              <th className="px-4 py-2 font-medium">Last seen</th>
              <th className="px-4 py-2 font-medium">Versions</th>
              <th className="px-4 py-2 font-medium">Fixed in</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <tr key={g._id} className="border-b border-black/5 last:border-0 hover:bg-[#3a86ff]/5">
                <td className="max-w-md px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    {g.alert && <AlertBadge kind={g.alert} />}
                    <Link href={`/errors/${g._id}`} className="truncate font-medium hover:text-[#3a86ff]">
                      {g.title}
                    </Link>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-zinc-600">{g.feature}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{g.count}</td>
                <td className="px-4 py-2.5 text-zinc-600">{ago(g.lastSeen, now)}</td>
                <td className="px-4 py-2.5 text-zinc-600">{g.versions.slice(-3).join(", ")}</td>
                <td className="px-4 py-2.5 text-zinc-600">{g.fixedIn ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
