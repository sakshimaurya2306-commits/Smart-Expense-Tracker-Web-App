import { useEffect, useMemo, useState } from "react";
import { Search, Trash2, PlusCircle } from "lucide-react";
import API from "../services/api";

const categories = [
  "Food",
  "Rent",
  "Travel",
  "Shopping",
  "Bills",
  "Education",
  "Health",
  "Salary",
  "Freelance",
  "Other"
];

const money = (value = 0) => `Rs ${Number(value).toLocaleString("en-IN")}`;

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    type: "expense",
    amount: "",
    category: "Food",
    description: "",
    currency: "INR",
    date: new Date().toISOString().slice(0, 10)
  });

  const load = async () => {
    try {
      const res = await API.get("/transactions");
      setTransactions(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load transactions");
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!form.amount || Number(form.amount) <= 0) {
      setError("Please enter a valid amount.");
      return;
    }

    const transactionData = {
      ...form,
      amount: Number(form.amount),
      description: form.description.trim() || `${form.category} transaction`
    };

    try {
      await API.post("/transactions", transactionData);

      setMessage("Transaction saved successfully.");

      setForm({
        type: "expense",
        amount: "",
        category: "Food",
        description: "",
        currency: "INR",
        date: new Date().toISOString().slice(0, 10)
      });

      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Transaction not saved");
    }
  };

  const remove = async (id) => {
    try {
      await API.delete(`/transactions/${id}`);
      setMessage("Transaction deleted.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return transactions.filter((item) => {
      const matchesType = typeFilter === "all" || item.type === typeFilter;
      const text = `${item.description} ${item.category}`.toLowerCase();
      const matchesQuery = text.includes(query.toLowerCase());
      return matchesType && matchesQuery;
    });
  }, [transactions, query, typeFilter]);

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      <section>
        <p className="eyebrow">Money records</p>
        <h1 className="text-4xl font-black">Transactions</h1>
        <p className="mt-2 text-slate-400">
          Add income and expenses with category, date, and source tracking.
        </p>
      </section>

      {error && (
        <div className="mt-5 rounded-xl border border-rose-400/30 bg-rose-500/10 p-4 text-rose-200">
          {error}
        </div>
      )}

      {message && (
        <div className="mt-5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-emerald-200">
          {message}
        </div>
      )}

      <form
        onSubmit={submit}
        className="panel mt-6 grid gap-3 md:grid-cols-6"
      >
        <select
          className="input"
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        <input
          className="input"
          type="number"
          placeholder="Amount"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
        />

        <select
          className="input"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        >
          {categories.map((cat) => (
            <option key={cat}>{cat}</option>
          ))}
        </select>

        <input
          className="input"
          placeholder="Description optional"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />

        <input
          className="input"
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
        />

        <button type="submit" className="btn flex items-center justify-center gap-2">
          <PlusCircle size={18} />
          Add
        </button>
      </form>

      <section className="mt-6 flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3.5 text-slate-500" size={18} />
          <input
            className="input pl-10"
            placeholder="Search description or category"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select
          className="input md:w-52"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-white/10">
        <div className="grid grid-cols-5 bg-white/5 p-4 text-sm font-bold text-slate-300">
          <span>Date</span>
          <span>Description</span>
          <span>Category</span>
          <span>Amount</span>
          <span>Action</span>
        </div>

        {filtered.length === 0 && (
          <p className="p-6 text-slate-400">
            No transactions found. Add a few records to make your dashboard powerful.
          </p>
        )}

        {filtered.map((item) => (
          <div key={item._id} className="grid grid-cols-5 items-center border-t border-white/10 p-4 text-sm">
            <span>{new Date(item.date).toLocaleDateString()}</span>
            <span className="font-medium">{item.description}</span>
            <span>{item.category}</span>
            <span className={item.type === "income" ? "text-emerald-300" : "text-rose-300"}>
              {item.type === "income" ? "+" : "-"} {money(item.amount)}
            </span>
            <button onClick={() => remove(item._id)} className="flex items-center gap-2 text-rose-300">
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        ))}
      </section>
    </main>
  );
}