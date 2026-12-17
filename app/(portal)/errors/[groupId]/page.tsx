import Link from "next/link";
import { notFound } from "next/navigation";

import { portal, view } from "@/lib/convex";
import { ago } from "@/lib/format";

import { acknowledge, markFixed } from "../../actions";
import { AlertBadge } from "../../alert-badge";

// One group: its reports (each shown by its reference, never who sent it), mark fixed, acknowledge.
export default async function GroupPage({ params }: PageProps<"/errors/[groupId]">) {
  const { groupId } = await params;
  await view("error group", `groupId=${groupId}`);
  const [groups, reports] = await Promise.all([portal.groups(), portal.groupReports(groupId)]);
  const group = groups.find((g) => g._id === groupId);
  if (!group) notFound();
  // eslint-disable-next-line react-hooks/purity -- a server render's own time, for "5 min ago"
  const now = Date.now();
  return (
    <section className="space-y-5">
      <Link href="/errors" className="text-sm text-zinc-500 hover:text-[#3a86ff]">
        ← Errors
      </Link>
      <div className="space-y-2 rounded-xl bg-white p-5">
        <div className="flex items-center gap-2">
          {group.alert && <AlertBadge kind={group.alert} />}
          <h1 className="text-lg font-semibold">{group.title}</h1>
        </div>
        <p className="text-sm text-zinc-600">
          {group.feature} · {group.count} reports · first {ago(group.firstSeen, now)}, last {ago(group.lastSeen, now)}
          {" · "}versions {group.versions.join(", ")} · {group.os.join(", ")}
        </p>
        {group.fixedIn && (
          <p className="text-sm">
            Fixed in <strong>{group.fixedIn}</strong>
            {group.issueUrl && (
              <>
                {" · "}
                <a href={group.issueUrl} className="text-[#3a86ff] underline" rel="noreferrer noopener" target="_blank">
                  issue
                </a>
              </>
            )}
          </p>
        )}
        <div className="flex flex-wrap items-end gap-3 pt-2">
          <form action={markFixed.bind(null, group._id)} className="flex flex-wrap items-end gap-2">
            <label className="text-xs text-zinc-500">
              Fixed in release
              <input
                name="fixedIn"
                required
                pattern="\d+\.\d+(\.\d+)?"
                placeholder="1.4"
                defaultValue={group.fixedIn ?? ""}
                className="mt-1 block w-24 rounded-md border border-black/10 px-2 py-1.5 text-sm text-[#1f1f24]"
              />
            </label>
            <label className="text-xs text-zinc-500">
              Issue (https)
              <input
                name="issueUrl"
                type="url"
                placeholder="https://github.com/…/issues/12"
                defaultValue={group.issueUrl ?? ""}
                className="mt-1 block w-72 rounded-md border border-black/10 px-2 py-1.5 text-sm text-[#1f1f24]"
              />
            </label>
            <button className="btn-action">Mark fixed</button>
          </form>
          {group.alert && (
            <form action={acknowledge.bind(null, group._id)}>
              <button className="btn-quiet">Acknowledge alert</button>
            </form>
          )}
        </div>
      </div>
      <h2 className="text-sm font-semibold text-zinc-600">Reports ({reports.length} shown, newest first)</h2>
      <div className="space-y-3">
        {reports.map((r) => (
          <details key={r._id} className="rounded-xl bg-white p-4 text-sm">
            <summary className="flex cursor-pointer flex-wrap gap-x-4 gap-y-1">
              <span className="font-mono font-medium">{r.ref}</span>
              <span className="text-zinc-600">{ago(r.at, now)}</span>
              <span className="text-zinc-600">{r.appVersion}</span>
              <span className="text-zinc-600">{r.os}</span>
              {r.note && <span className="truncate text-zinc-800">“{r.note}”</span>}
            </summary>
            <dl className="mt-3 grid grid-cols-[8rem_1fr] gap-x-4 gap-y-2">
              <dt className="text-zinc-500">Error</dt>
              <dd>{r.message || "—"}</dd>
              <dt className="text-zinc-500">Note</dt>
              <dd className="whitespace-pre-wrap">{r.note || "—"}</dd>
              <dt className="text-zinc-500">Stack trace</dt>
              <dd>
                <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs">{r.stack || "—"}</pre>
              </dd>
              <dt className="text-zinc-500">Log lines</dt>
              <dd>
                <pre className="max-h-64 overflow-auto whitespace-pre-wrap font-mono text-xs">
                  {r.logLines.join("\n") || "—"}
                </pre>
              </dd>
            </dl>
          </details>
        ))}
      </div>
    </section>
  );
}
