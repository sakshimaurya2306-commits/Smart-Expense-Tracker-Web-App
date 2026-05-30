import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  ReceiptText,
  Target,
  WalletCards
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import API from "../services/api";

const colors = ["#34d399", "#60a5fa", "#f59e0b", "#fb7185", "#a78bfa", "#22d3ee"];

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

export default function Dashboard() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    API.get("/dashboard/summary").then((res) => setSummary(res.data));
  }, []);

  if (!summary) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-8">
        Loading dashboard...
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Personal finance command center</p>
          <h1 className="mt-2 text-4xl font-black text-white md:text-5xl">
            Track spending, budgets, and cashflow in one place.
          </h1>
          <p className="mt-4 max-w-2xl text-slate-300">
            A recruiter-friendly MERN dashboard with JWT auth, CRUD, MongoDB data,
            budget alerts, charts, CSV import, and OCR receipt scanning.
          </p>

          <div className="mt-6 flex gap-3">
            <Link to="/transactions" className="btn">
              Add Transaction
            </Link>
            <Link to="/budgets" className="btn-secondary">
              Set Budget
            </Link>
          </div>
        </div>

        <div className="metric-tile">
          <p className="text-sm text-slate-400">Available balance</p>
          <h2 className="mt-2 text-4xl font-black">{money(summary.balance)}</h2>
          <p className="mt-3 text-sm text-emerald-200">
            Income minus expenses
          </p>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-4">
        <Card title="Income" value={money(summary.totalIncome)} icon={<ArrowUpCircle />} />
        <Card title="Expense" value={money(summary.totalExpense)} icon={<ArrowDownCircle />} />
        <Card title="Balance" value={money(summary.balance)} icon={<WalletCards />} />
        <Card title="Transactions" value={summary.transactionCount || 0} icon={<ReceiptText />} />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="panel">
          <p className="eyebrow">Cashflow</p>
          <h2 className="mb-4 text-xl font-bold">Income vs Expense</h2>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={summary.monthlyTrend || []}
                margin={{ top: 20, right: 25, left: 20, bottom: 40 }}
              >
                <CartesianGrid stroke="#1e293b" strokeDasharray="4 4" />

                <XAxis
                  dataKey="month"
                  stroke="#94a3b8"
                  tickFormatter={formatMonth}
                  interval={0}
                  tickMargin={14}
                />

                <YAxis
                  stroke="#94a3b8"
                  tickFormatter={(value) => Number(value).toLocaleString("en-IN")}
                />

                <Tooltip content={<CustomTooltip />} />

                <Area
                  dataKey="income"
                  name="Income"
                  stroke="#34d399"
                  fill="#34d39933"
                  strokeWidth={3}
                />

                <Area
                  dataKey="expense"
                  name="Expense"
                  stroke="#fb7185"
                  fill="#fb718533"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <p className="eyebrow">Categories</p>
          <h2 className="mb-4 text-xl font-bold">Expense Breakdown</h2>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.categoryWiseExpense || []}
                  dataKey="amount"
                  nameKey="category"
                  innerRadius={65}
                  outerRadius={105}
                >
                  {(summary.categoryWiseExpense || []).map((_, index) => (
                    <Cell key={index} fill={colors[index % colors.length]} />
                  ))}
                </Pie>

                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="panel">
          <p className="eyebrow">Budget health</p>
          <h2 className="mb-4 text-xl font-bold">Budget Alerts</h2>

          <div className="space-y-3">
            {(summary.budgetAlerts || []).length === 0 && (
              <p className="text-slate-400">No budgets added yet.</p>
            )}

            {(summary.budgetAlerts || []).map((item) => (
              <div key={item.category} className="rounded-xl bg-slate-950/70 p-4">
                <div className="flex justify-between">
                  <span>{item.category}</span>
                  <span>{item.percentage}%</span>
                </div>

                <div className="mt-2 h-2 rounded-full bg-slate-800">
                  <div
                    className={
                      item.status === "exceeded"
                        ? "h-2 rounded-full bg-rose-500"
                        : item.status === "warning"
                        ? "h-2 rounded-full bg-amber-400"
                        : "h-2 rounded-full bg-emerald-400"
                    }
                    style={{ width: `${Math.min(item.percentage, 100)}%` }}
                  />
                </div>

                <p className="mt-2 text-sm text-slate-400">
                  Spent {money(item.spent)} of {money(item.budget)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <p className="eyebrow">Recent activity</p>
          <h2 className="mb-4 text-xl font-bold">Latest Transactions</h2>

          <div className="space-y-3">
            {(summary.recentTransactions || []).length === 0 && (
              <p className="text-slate-400">No transactions yet.</p>
            )}

            {(summary.recentTransactions || []).map((item) => (
              <div
                key={item._id}
                className="flex justify-between rounded-xl bg-slate-950/70 p-4"
              >
                <div>
                  <p className="font-semibold">{item.description || item.category}</p>
                  <p className="text-sm text-slate-400">
                    {item.category} • {new Date(item.date).toLocaleDateString("en-IN")}
                  </p>
                </div>

                <p className={item.type === "income" ? "text-emerald-300" : "text-rose-300"}>
                  {item.type === "income" ? "+" : "-"} {money(item.amount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function Card({ title, value, icon }) {
  return (
    <div className="panel">
      <div className="text-emerald-300">{icon}</div>
      <p className="mt-4 text-sm text-slate-400">{title}</p>
      <h3 className="mt-1 text-2xl font-black">{value}</h3>
    </div>
  );
}

function PieTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;

  const item = payload[0];

  return (
    <div className="rounded-xl border border-white/10 bg-slate-950 p-4 shadow-xl">
      <p className="text-sm font-bold text-white">{item.name}</p>
      <p className="text-sm text-emerald-300">{money(item.value)}</p>
    </div>
  );
}