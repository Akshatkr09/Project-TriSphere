"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "@/components/Header";
import { api } from "@/lib/api";

function CheckoutForm(){
  const q=useSearchParams(),router=useRouter();
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [authorized,setAuthorized]=useState(false);
  const [simulate,setSimulate]=useState<"success"|"failure">("success");
  const roomTypeId=q.get("roomTypeId")||"";
  const checkIn=q.get("checkIn")||"";
  const checkOut=q.get("checkOut")||"";
  const guests=Number(q.get("guests")||2);

  useEffect(()=>{
    if(!roomTypeId||!checkIn||!checkOut||checkOut<=checkIn){setError("Your booking details are incomplete. Please select your dates and room again.");return;}
    if(!localStorage.getItem("trisphere_token")){
      const next=window.location.pathname+window.location.search;
      router.replace("/login?next="+encodeURIComponent(next));
      return;
    }
    setAuthorized(true);
  },[roomTypeId,checkIn,checkOut,router]);

  async function book(e:React.FormEvent){
    e.preventDefault();setBusy(true);setError("");
    try{
      const key="hold-"+crypto.randomUUID();
      const hold=await api<any>("/bookings/holds",{method:"POST",body:JSON.stringify({roomTypeId,checkIn,checkOut,guests,rooms:1,guestName:name,guestEmail:email,idempotencyKey:key})});
      const payment=await api<any>("/bookings/"+hold.id+"/pay",{method:"POST",body:JSON.stringify({idempotencyKey:"payment-"+crypto.randomUUID(),simulate})});
      if(payment.bookingStatus==="CONFIRMED")router.push("/trips?confirmed="+encodeURIComponent(hold.reference));
      else setError("Sandbox payment failed. Your room hold has been released. Return to the property page to try again.");
    }catch(e:any){setError(e.message||"We couldn't complete this booking. Please try again.");}
    finally{setBusy(false);}
  }

  return <><Header/><main className="container grid min-h-[75vh] place-items-center py-12">
    {!authorized?<div className="surface w-full max-w-xl p-7 text-center text-sm text-stone-500">{error||"Checking your booking details…"}</div>:<form onSubmit={book} className="surface w-full max-w-xl p-7 shadow">
      <p className="text-sm font-bold uppercase tracking-widest text-emerald-800">Secure your stay</p>
      <h1 className="mt-2 text-3xl font-black">Complete your booking</h1>
      <div className="mt-4 rounded-xl bg-stone-50 p-4 text-sm"><p className="font-semibold">Your stay</p><p className="mt-1 text-stone-600">{checkIn} to {checkOut} · {guests} guest(s) · 1 room</p></div>
      <label className="mt-6 block text-sm font-semibold">Lead guest name<input className="field mt-2" value={name} onChange={e=>setName(e.target.value)} autoComplete="name" required minLength={2}/></label>
      <label className="mt-4 block text-sm font-semibold">Contact email<input type="email" className="field mt-2" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required/></label>
      <div className="mt-6 rounded-xl bg-stone-50 p-4"><p className="font-bold">Demo payment</p><p className="mt-1 text-sm text-stone-500">This assessment uses a payment sandbox. No real money is charged.</p><select className="field mt-3" value={simulate} onChange={e=>setSimulate(e.target.value as "success"|"failure")}><option value="success">Simulate successful payment</option><option value="failure">Simulate failed payment</option></select></div>
      {error&&<p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button className="btn mt-6 w-full" disabled={busy||!roomTypeId}>{busy?"Processing booking…":"Confirm booking"}</button>
      <p className="mt-3 text-center text-xs text-stone-500">Your room is held temporarily while the sandbox payment is processed.</p>
    </form>}
  </main></>;
}
export default function Checkout(){return <Suspense fallback={<p className="p-10">Loading checkout…</p>}><CheckoutForm/></Suspense>}
