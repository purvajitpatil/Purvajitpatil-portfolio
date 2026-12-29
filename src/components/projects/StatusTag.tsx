import type { Status } from "@/data/projects";

export function StatusTag({ status }: { status: Status }) {
  const live = status === "Live";
  return (
    <span className={`label inline-flex items-center gap-2 ${live ? "text-cyan" : "text-amber"}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full bg-current ${live ? "pulse" : ""}`} />{status}
    </span>
  );
}
