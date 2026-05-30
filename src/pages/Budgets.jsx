import { useEffect, useState } from "react";
import { Target, Trash2 } from "lucide-react";
import API from "../services/api";

const categories = ["Food", "Rent", "Travel", "Shopping", "Bills", "Education", "Health", "Other"];
const money = (v = 0) => `Rs ${Number(v).toLocaleString("en-IN")}`;

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [form, setForm] = useState({
    category: "Food",
    amount: "",
    month: new Date().toISOString().slice(0, 7),
    currency: "INR"
  });

  const load = async () => {
    const res = await API.get("/budgets");
    setBudgets(res.data);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.amount) return;

    await API.post("/budgets", {
      ...form,
      amount: Number(form.amount)
    });

    setForm({ ...form, amount: "" });
    load();
  };

  const remove = async (id) => {
    await API.delete(`/budgets/${id}`);
    load();
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <div>
        <p className="eyebrow">Budget planning</p>
        <h1 className="text-4xl font-black">Budgets</h1>
        <p className="mt-2 text-slate-400">Set monthly category limits and show budget alert logic on the dashboard.</p>
      </div>

      <form onSubmit={submit} className="panel mt-6 grid gap-3 md:grid-cols-4">
        <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          {categories.map((cat) => <option key={cat}>{cat}</option>)}
        </select>

        <input className="input" placeholder="Budget amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />

        <input className="input" placeholder="YYYY-MM" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} />

        <button className="btn flex items-center justify-center gap-2">
          <Target size={18} />
          Save
        </button>
      </form>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {budgets.length === 0 && (
          <div className="panel md:col-span-3">
            <p className="text-slate-400">No budgets yet. Add Food, Rent, Travel, Shopping, or Bills budgets.</p>
          </div>
        )}

        {budgets.map((budget) => (
          <div key={budget._id} className="panel">
            <div className="flex justify-between gap-4">
              <div>
                <p className="text-sm text-slate-400">{budget.month}</p>
                <h2 className="mt-1 text-2xl font-black">{budget.category}</h2>
              </div>
              <button onClick={() => remove(budget._id)} className="text-rose-300">
                <Trash2 size={18} />
              </button>
            </div>
            <p className="mt-5 text-3xl font-black text-emerald-300">{money(budget.amount)}</p>
            <p className="mt-2 text-sm text-slate-400">Monthly spending limit</p>
          </div>
        ))}
      </section>
    </main>
  );
}