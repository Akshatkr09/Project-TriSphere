"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { api } from "@/lib/api";

export default function Register() {
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const router=useRouter();

  async function submit(e:React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      await api("/auth/register",{method:"POST",body:JSON.stringify({name,email,password})});
      const login=await api<{accessToken:string;user:{role:string}}>("/auth/login",{method:"POST",body:JSON.stringify({email,password})});
      localStorage.setItem("trisphere_token",login.accessToken);
      localStorage.setItem("trisphere_role",login.user.role);
      const next=new URLSearchParams(window.location.search).get("next");
      router.replace(next&&next.startsWith("/")&&!next.startsWith("//")?next:"/");
      router.refresh();
    } catch(e:any) { setError(e.message||"Unable to create your account."); }
    finally { setBusy(false); }
  }

  return <><Header/><main className="container grid min-h-[75vh] place-items-center py-12">
    <form onSubmit={submit} className="surface w-full max-w-md p-8 shadow">
      <p className="text-sm font-bold uppercase tracking-widest text-emerald-800">Start exploring</p>
      <h1 className="mt-2 text-3xl font-black">Create your account</h1>
      <p className="mt-2 text-sm text-stone-500">Save your bookings and keep your trips together.</p>
      <label className="mt-7 block text-sm font-semibold">Full name<input className="field mt-2" value={name} onChange={e=>setName(e.target.value)} autoComplete="name" minLength={2} required/></label>
      <label className="mt-4 block text-sm font-semibold">Email<input className="field mt-2" type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required/></label>
      <label className="mt-4 block text-sm font-semibold">Password<input className="field mt-2" type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password" minLength={8} required/><span className="mt-1 block text-xs font-normal text-stone-500">Use at least 8 characters.</span></label>
      {error&&<p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button className="btn mt-6 w-full" disabled={busy}>{busy?"Creating account…":"Create account"}</button>
      <p className="mt-5 text-center text-sm text-stone-600">Already have an account? <Link href="/login" className="font-bold text-emerald-800 underline">Sign in</Link></p>
    </form>
  </main></>;
}
