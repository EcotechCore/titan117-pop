import { portal, view } from "@/lib/convex";

// Who viewed or changed what, and when (guardrails §12b). Append-only; kept 2 years.
export default async function AuditPage() {
  await view("audit");
  const rows = await portal.audit();
  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">Audit</h1>
      <table className="w-full overflow-hidden rounded-xl bg-white text-sm">
        <thead className="text-left text-xs text-zinc-500">
          <tr className="border-b border-black/5">
            <th className="px-4 py-2 font-medium">When</th>
            <th className="px-4 py-2 font-medium">Who</th>
            <th className="px-4 py-2 font-medium">What</th>
            <th className="px-4 py-2 font-medium">Details</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r._id} className="border-b border-black/5 last:border-0">
              <td className="whitespace-nowrap px-4 py-2 tabular-nums text-zinc-600">
                {new Date(r.at).toISOString().replace("T", " ").slice(0, 19)} UTC
              </td>
              <td className="px-4 py-2 font-mono text-xs">{r.staff}</td>
              <td className="px-4 py-2">{r.action}</td>
              <td className="px-4 py-2 font-mono text-xs text-zinc-600">{r.target}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
