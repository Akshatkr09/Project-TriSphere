"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { api } from "@/lib/api";
import { CalendarDays, MapPin, ArrowRight } from "lucide-react";

type Booking={id:string;reference:string;status:string;checkIn:string;checkOut:string;guests:number;totalAmount:string;roomType:{name:string;property:{name:string;city:string;country:string}}};

export default function Trips(){
  const router=useRouter();
  const [items,setItems]=useState<Booking[]>([]);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState("");
  const [ready,setReady]=useState(false);

  useEffect(()=>{
    if(!localStorage.getItem("trisphere_token")){
      router.replace("/login?next=%2Ftrips");
      return;
    }
    api<Booking[]>("/bookings/me").then(setItems).catch(e=>setError(e.message||"Unable to load your trips.")).finally(()=>setReady(true));
  },[router]);

  async function cancel(id:string){
    setBusy(id);setError("");
    try{await api("/bookings/"+id+"/cancel",{method:"POST"});setItems(current=>current.map(b=>b.id===id?{...b,status:"CANCELLED"}:b));}
    catch(e:any){setError(e.message||"Could not cancel this booking.");}
    finally{setBusy("");}
  }

  const active=items.filter(b=>b.status==="CONFIRMED"||b.status==="PENDING_PAYMENT");
  const past=items.filter(b=>!["CONFIRMED","PENDING_PAYMENT"].includes(b.status));

  return <><Header/><main className="container py-12">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-widest text-emerald-800">Your itinerary</p><h1 className="mt-2 text-3xl font-black">My trips</h1><p className="mt-2 text-stone-500">Your reservations and travel details, all in one place.</p></div><button className="btn" onClick={()=>router.push("/search")}>Explore stays <ArrowRight className="ml-1 inline" size={15}/></button></div>
    {error&&<p role="alert" className="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}
    {!ready?<p className="py-16 text-center text-stone-500">Loading your trips…</p>:items.length===0?<div className="surface mt-8 p-10 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-800"><CalendarDays size={25}/></div><h2 className="mt-4 text-xl font-black">Your next trip starts here</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-500">You haven't booked a stay yet. Explore destinations, compare rooms and your confirmed reservations will appear here.</p><button className="btn mt-6" onClick={()=>router.push("/search")}>Find a stay</button></div>:<div className="mt-8 space-y-9">
      <section><h2 className="mb-4 text-xl font-black">Upcoming and active</h2>{active.length===0?<p className="surface p-5 text-sm text-stone-500">No upcoming trips at the moment.</p>:<div className="grid gap-4">{active.map(b=><article key={b.id} className="surface flex flex-col justify-between gap-5 p-5 md:flex-row md:items-center"><div><p className="text-xs font-bold uppercase tracking-wider text-emerald-800">{b.reference}</p><h3 className="mt-1 text-xl font-black">{b.roomType.property.name}</h3><p className="mt-2 flex items-center gap-2 text-sm text-stone-500"><MapPin size={14}/>{b.roomType.property.city}, {b.roomType.property.country}</p><p className="mt-1 text-sm text-stone-500">{b.roomType.name} · {b.checkIn.slice(0,10)} to {b.checkOut.slice(0,10)} · {b.guests} guest(s)</p><p className="mt-2 font-semibold">₹{Number(b.totalAmount).toLocaleString("en-IN")} · {b.status.replaceAll("_"," ")}</p></div>{b.status==="CONFIRMED"&&<button className="rounded-lg border border-red-200 px-4 py-2 text-sm font-bold text-red-700 disabled:opacity-50" disabled={busy===b.id} onClick={()=>cancel(b.id)}>{busy===b.id?"Cancelling…":"Cancel booking"}</button>}</article>)}</div>}</section>
      {past.length>0&&<section><h2 className="mb-4 text-xl font-black">Booking history</h2><div className="grid gap-3">{past.map(b=><article key={b.id} className="surface p-5"><p className="text-xs font-bold uppercase tracking-wider text-stone-500">{b.reference} · {b.status.replaceAll("_"," ")}</p><h3 className="mt-1 font-bold">{b.roomType.property.name}</h3><p className="mt-1 text-sm text-stone-500">{b.roomType.name} · {b.checkIn.slice(0,10)} to {b.checkOut.slice(0,10)}</p></article>)}</div></section>}
    </div>}
  </main></>;
}
