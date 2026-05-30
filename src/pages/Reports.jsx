import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import API from "../services/api";

const money = (value = 0) => `Rs ${Number(value).toLocaleString("en-IN")}`;

function formatMonth(value) {
  if (!value) return "";

  const [year, month] = value.split("-");
  const date = new Date(Number(year), Number(month) - 1);

  return date.toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric"
  });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-white/10 bg-slate-950 p-4 shadow-xl">
      <p className="mb-2 text-sm font-bold text-white">{formatMonth(label)}</p>

      {payload.map((item) => (
        <p
          key={item.dataKey}
          className={item.dataKey === "income" ? "text-emerald-300" : "text-rose-300"}
        >
          {item.dataKey === "income" ? "Income" : "Expense"}: {money(item.value)}
        </p>
      ))}
    </div>
  );
}

export default function Reports() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    API.get("/dashboard/summary").then((res) => setSummary(res.data));
  }, []);

  if (!summary) {
    return <main className="mx-auto max-w-7xl px-5 py-8">Loading reports...</main>;
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <div>
        <p className="eyebrow">Analytics</p>
        <h1 className="text-4xl font-black">Reports</h1>
        <p className="mt-2 text-slate-400">
          Visual reports for cashflow, category spending, and budget health.
        </p>
      </div>

      <section className="mt-6 grid gap-6">
        <div className="panel">
          <h2 className="mb-4 text-xl font-bold">Monthly Cashflow</h2>

          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={summary.monthlyTrend || []}
                margin={{ top: 20, right: 30, left: 20, bottom: 35 }}
              >
                <CartesianGrid stroke="#1e293b" strokeDasharray="4 4" />

                <XAxis
                  dataKey="month"
                  stroke="#94a3b8"
                  tickFormatter={formatMonth}
                  interval={0}
                  angle={0}
                  tickMargin={12}
                />

                <YAxis
                  stroke="#94a3b8"
                  tickFormatter={(value) => Number(value).toLocaleString("en-IN")}
                />

                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="bottom" height={36} />

                <Bar dataKey="expense" name="Expense" fill="#fb7185" radius={[8, 8, 0, 0]} />
                <Bar dataKey="income" name="Income" fill="#34d399" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <h2 className="mb-4 text-xl font-bold">Category Expense Ranking</h2>

          <div className="space-y-3">
            {(summary.categoryWiseExpense || []).length === 0 && (
              <p className="text-slate-400">No expense data available yet.</p>
            )}

            {(summary.categoryWiseExpense || []).map((item, index) => (
              <div key={item.category} className="rounded-xl bg-slate-950/70 p-4">
                <div className="flex justify-between gap-4">
                  <span>
                    {index + 1}. {item.category}
                  </span>
                  <span>{money(item.amount)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}