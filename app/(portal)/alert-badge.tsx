import { alertLabel, type AlertKind } from "@/lib/format";

export function AlertBadge({ kind }: { kind: AlertKind }) {
  return (
    <span className="whitespace-nowrap rounded-full border border-[#b3261e]/30 bg-[#b3261e]/10 px-2 py-0.5 text-xs font-medium text-[#b3261e]">
      {alertLabel(kind)}
    </span>
  );
}
