import type { ProjectStatus } from "../types";

const labels: Record<ProjectStatus, string> = {
  live: "Live demo",
  "local-demo": "Local demo",
  source: "Source code",
  prototype: "Prototype",
  planned: "Planned",
  "in-progress": "In progress",
  completed: "Completed",
  simulation: "Simulation",
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const color =
    status === "local-demo" || status === "live" || status === "completed"
      ? "var(--sky)"
      : status === "simulation" || status === "prototype" || status === "in-progress"
        ? "var(--accent)"
        : "var(--muted)";
  return (
    <span className="badge" style={{ color }}>
      {labels[status] ?? status}
    </span>
  );
}
