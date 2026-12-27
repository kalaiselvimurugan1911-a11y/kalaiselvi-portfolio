import { type ReactElement, type ReactNode } from "react";
import { ResponsiveContainer, Tooltip } from "recharts";

export function ChartFrame({
  title,
  children,
  height = 260,
}: {
  title: string;
  children: ReactElement;
  height?: number;
}) {
  return (
    <section className="panel p-4">
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export function AxisTooltip() {
  return (
    <Tooltip
      contentStyle={{
        background: "var(--card)",
        border: "1px solid var(--line)",
        borderRadius: 12,
        color: "var(--text)",
      }}
      labelStyle={{ color: "var(--text)" }}
      itemStyle={{ color: "var(--text)" }}
    />
  );
}

export function ChartNote({ children }: { children: ReactNode }) {
  return <p className="muted mt-3 text-xs leading-5">{children}</p>;
}
