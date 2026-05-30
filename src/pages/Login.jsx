import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    await login(form);
    navigate("/");
  };

  return (
    <main className="grid min-h-screen place-items-center px-5">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-8">
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-slate-400">Sign in to manage your money smarter.</p>

        <input className="input mt-6" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="input mt-3" type="password" placeholder="Password" onChange={(e) => setForm({ ...form, password: e.target.value })} />

        <button className="btn mt-5 w-full">Login</button>

        <p className="mt-4 text-sm text-slate-400">
          New here? <Link className="text-emerald-300" to="/register">Create account</Link>
        </p>
      </form>
    </main>
  );
}