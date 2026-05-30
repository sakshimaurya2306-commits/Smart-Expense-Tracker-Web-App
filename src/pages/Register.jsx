import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    await register(form);
    navigate("/");
  };

  return (
    <main className="grid min-h-screen place-items-center px-5">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-8">
        <h1 className="text-3xl font-bold">Create account</h1>
        <p className="mt-2 text-slate-400">Start tracking income, expenses, and budgets.</p>

        <input className="input mt-6" placeholder="Name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="input mt-3" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="input mt-3" type="password" placeholder="Password" onChange={(e) => setForm({ ...form, password: e.target.value })} />

        <button className="btn mt-5 w-full">Register</button>

        <p className="mt-4 text-sm text-slate-400">
          Already registered? <Link className="text-emerald-300" to="/login">Login</Link>
        </p>
      </form>
    </main>
  );
}