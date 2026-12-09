"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { api } from "@/lib/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await api<{accessToken:string;user:{role:string}}>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem("trisphere_token", r.accessToken);
      localStorage.setItem("trisphere_role", r.user.role);
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/");
      router.refresh();
    } catch (e: any) {
      setError(e.message || "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <><Header/><main className="container grid min-h-[75vh] place-items-center py-12">
    <form onSubmit={submit} className="surface w-full max-w-md p-8 shadow">
      <p className="text-sm font-bold uppercase tracking-widest text-emerald-800">Welcome back</p>
      <h1 className="mt-2 text-3xl font-black">Sign in to TripSphere</h1>
      <p className="mt-2 text-sm text-stone-500">Sign in when you're ready to reserve a stay or view your trips.</p>
      <label className="mt-7 block text-sm font-semibold">Email<input className="field mt-2" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
      <label className="mt-4 block text-sm font-semibold">Password<input className="field mt-2" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>
      {error&&<p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button className="btn mt-6 w-full" disabled={busy}>{busy?"Signing in…":"Sign in"}</button>
      <p className="mt-5 text-center text-sm text-stone-600">New to TripSphere? <Link href="/register" className="font-bold text-emerald-800 underline">Create an account</Link></p>
      <div className="mt-5 rounded-xl bg-stone-50 p-3 text-xs text-stone-500"><strong>Demo account</strong><br/>traveler@trisphere.demo<br/>Password: TripSphere@123</div>
    </form>
  </main></>;
}
