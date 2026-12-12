import { useHydrated } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmtRupee } from "@/lib/farm/format";
import { tr, useLang } from "@/lib/i18n";

export type SalesExpensePoint = {
  date: string;
  label: string;
  sales: number;
  expenses: number;
};

export function SalesExpenseChart({ data }: { data: SalesExpensePoint[] }) {
  const lang = useLang();
  const hydrated = useHydrated();
  if (!hydrated) {
    return <div className="h-52 w-full" />;
  }
  const hasAny = data.some((d) => d.sales > 0 || d.expenses > 0);

  if (!hasAny) {
    return (
      <div className="grid h-44 place-items-center rounded-2xl bg-muted/40 px-4 text-center text-xs font-medium text-muted-foreground">
        निवडलेल्या कालावधीत विक्री किंवा खर्चाची नोंद नाही.
      </div>
    );
  }

  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            fontSize={11}
            stroke="var(--muted-foreground)"
            interval={data.length > 10 ? 4 : 0}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            fontSize={11}
            allowDecimals={false}
            stroke="var(--muted-foreground)"
            tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            formatter={(value, name) => [
              fmtRupee(Number(value ?? 0)),
              name === "sales" ? tr("विक्री", lang) : tr("खर्च", lang),
            ]}
            labelFormatter={(label) => `${tr("तारीख", lang)}: ${String(label)}`}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--border)",
              background: "var(--card)",
              fontSize: 12,
            }}
          />
          <Bar dataKey="sales" name="sales" radius={[6, 6, 2, 2]} fill="var(--chart-1)" />
          <Bar dataKey="expenses" name="expenses" radius={[6, 6, 2, 2]} fill="var(--chart-4)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
