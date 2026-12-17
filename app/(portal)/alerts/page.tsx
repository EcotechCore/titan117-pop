import Link from "next/link";

import { portal, view } from "@/lib/convex";
import { ago } from "@/lib/format";

import { acknowledge } from "../actions";
import { AlertBadge } from "../alert-badge";

// Open alerts (decided 17 Dec 2026): a new group, one back after its fix, or 10 reports within an hour.
export default async function AlertsPage() {
  await view("alerts");
  const alerts = await portal.alerts();
  // eslint-disable-next-line react-hooks/purity -- a server render's own time, for "5 min ago"
  const now = Date.now();
  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">Alerts</h1>
      <p className="text-sm text-zinc-500">
        A new error, one that came back after its fix, or ten reports within an hour. Each stays here until
        it&apos;s acknowledged or marked fixed.
      </p>
      {alerts.length === 0 ? (
        <p className="rounded-xl bg-white p-6 text-sm text-zinc-500">No open alerts.</p>
      ) : (
        <ul className="divide-y divide-black/5 overflow-hidden rounded-xl bg-white text-sm">
          {alerts.map((a) => (
            <li key={a._id} className="flex items-center gap-3 px-4 py-3">
              <AlertBadge kind={a.alert} />
              <Link href={`/errors/${a._id}`} className="min-w-0 flex-1 truncate font-medium hover:text-[#3a86ff]">
                {a.title}
              </Link>
              <span className="text-zinc-600">{a.feature}</span>
              <span className="tabular-nums text-zinc-600">{a.count} reports</span>
              <span className="text-zinc-600">{ago(a.alertAt, now)}</span>
              <form action={acknowledge.bind(null, a._id)}>
                <button className="btn-quiet">Acknowledge</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
