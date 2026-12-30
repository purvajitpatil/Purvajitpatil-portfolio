import type { Status } from "@/data/projects";

export function StatusTag({ status }: { status: Status }) {
  const live = status === "Live";
  const color = live ? "text-cyan" : status === "In development" ? "text-amber" : "text-ink/85";
  return (
    <span className={`inline-flex items-center gap-2 text-sm ${color}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full bg-current ${live ? "pulse" : ""}`} />{status}
    </span>
  );
}
