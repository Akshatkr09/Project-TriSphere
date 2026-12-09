"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "@/components/Header";
import { api } from "@/lib/api";
import { Star, ArrowRight } from "lucide-react";

type Property={id:string;slug:string;name:string;city:string;country:string;description:string;imageUrl:string;rating:string;amenities:string[];roomTypes:{id:string;name:string;maxGuests:number;baseRate:string}[]};

function Results(){
  const params=useSearchParams(),router=useRouter();
  const [items,setItems]=useState<Property[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const q=params.get("q")||"";
  const checkIn=params.get("checkIn")||"";
  const checkOut=params.get("checkOut")||"";
  const guests=params.get("guests")||"2";

  useEffect(()=>{
    setLoading(true);setError("");
    api<{items:Property[]}>("/properties?q="+encodeURIComponent(q))
      .then(r=>setItems(r.items))
      .catch(e=>setError(e.message||"Unable to load stays."))
      .finally(()=>setLoading(false));
  },[q]);

  function openStay(slug:string){
    const query=new URLSearchParams();
    if(checkIn)query.set("checkIn",checkIn);
    if(checkOut)query.set("checkOut",checkOut);
    query.set("guests",guests);
    router.push("/property/"+slug+"?"+query.toString());
  }

  return <><Header/><main className="container py-10">
    <p className="text-sm font-bold uppercase tracking-wider text-emerald-800">Find your stay</p>
    <h1 className="mt-2 text-3xl font-black">{q?"Stays in "+q:"Explore all stays"}</h1>
    <p className="mt-2 text-stone-500">{checkIn&&checkOut?checkIn+" to "+checkOut+" · "+guests+" guest(s) · ":""}Compare places and choose the stay that works for you.</p>
    {loading?<p className="py-16 text-center text-stone-500">Finding stays…</p>:error?<p className="surface mt-8 p-6 text-red-700">{error}. Please try again in a moment.</p>:items.length===0?<div className="surface mt-8 p-8 text-center"><p className="font-semibold">No properties found.</p><p className="mt-2 text-sm text-stone-500">Try another destination or browse all stays.</p><button className="btn mt-4" onClick={()=>router.push("/search")}>Browse all stays</button></div>:<div className="mt-8 grid gap-6 md:grid-cols-2">
      {items.map(p=><article key={p.id} className="surface grid overflow-hidden md:grid-cols-[.9fr_1.1fr]">
        <img className="h-60 w-full object-cover md:h-full" src={p.imageUrl} alt={p.name}/>
        <div className="flex flex-col p-5">
          <div className="flex items-center justify-between"><span className="pill">{p.city}, {p.country}</span><span className="flex items-center gap-1 text-sm font-bold"><Star size={15} fill="#e9b44c" stroke="#e9b44c"/>{p.rating}</span></div>
          <h2 className="mt-3 text-xl font-black">{p.name}</h2><p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-500">{p.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">{p.amenities.slice(0,3).map(a=><span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600" key={a}>{a}</span>)}</div>
          <div className="mt-auto flex items-end justify-between pt-6"><div><p className="text-xs text-stone-500">From</p><p className="text-xl font-black">₹{Math.min(...p.roomTypes.map(r=>Number(r.baseRate))).toLocaleString("en-IN")}<span className="text-xs font-normal text-stone-500"> / night</span></p></div><button className="btn" onClick={()=>openStay(p.slug)}>View stay <ArrowRight className="ml-1 inline" size={15}/></button></div>
        </div>
      </article>)}
    </div>}
  </main></>;
}
export default function Search(){return <Suspense fallback={<div className="p-10">Loading stays…</div>}><Results/></Suspense>}
