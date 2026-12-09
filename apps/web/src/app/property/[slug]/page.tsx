"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "@/components/Header";
import { api } from "@/lib/api";
import { Star, Users, ShieldCheck } from "lucide-react";

type Property={id:string;name:string;city:string;country:string;description:string;imageUrl:string;rating:string;amenities:string[];roomTypes:{id:string;name:string;description:string;maxGuests:number;baseRate:string;currency:string}[]};

export default function PropertyPage(){
  const {slug}=useParams<{slug:string}>();
  const router=useRouter();
  const [property,setProperty]=useState<Property|null>(null);
  const [error,setError]=useState("");
  const [checkIn,setCheckIn]=useState("");
  const [checkOut,setCheckOut]=useState("");
  const [guests,setGuests]=useState(2);
  const [room,setRoom]=useState("");
  const [checking,setChecking]=useState(false);

  useEffect(()=>{
    const query=new URLSearchParams(window.location.search);
    setCheckIn(query.get("checkIn")||"");
    setCheckOut(query.get("checkOut")||"");
    setGuests(Math.max(1,Math.min(6,Number(query.get("guests")||2))));
    api<Property>("/properties/"+slug).then(value=>{setProperty(value);setRoom(value.roomTypes[0]?.id||"");}).catch(e=>setError(e.message||"Unable to load this property."));
  },[slug]);

  async function reserve(){
    setError("");
    if(!room){setError("Please select a room.");return;}
    if(!checkIn||!checkOut||checkOut<=checkIn){setError("Choose valid check-in and check-out dates.");return;}
    setChecking(true);
    try{
      const availability=await api<{available:boolean}>("/availability?"+new URLSearchParams({roomTypeId:room,checkIn,checkOut,rooms:"1"}).toString());
      if(!availability.available){setError("This room is not available for all selected nights. Please try different dates or another room.");return;}
      router.push("/checkout?"+new URLSearchParams({roomTypeId:room,checkIn,checkOut,guests:String(guests)}).toString());
    }catch(e:any){setError(e.message||"Could not check availability. Please try again.");}
    finally{setChecking(false);}
  }

  if(error&&!property)return <><Header/><main className="container py-16"><p className="text-red-700">{error}</p><button className="btn mt-4" onClick={()=>router.push("/search")}>Back to stays</button></main></>;
  if(!property)return <><Header/><main className="container py-16 text-stone-500">Loading property…</main></>;
  return <><Header/><main className="container py-8">
    <img src={property.imageUrl} alt={property.name} className="h-[340px] w-full rounded-3xl object-cover"/>
    <div className="grid gap-10 py-8 lg:grid-cols-[1fr_380px]">
      <section>
        <span className="pill">{property.city}, {property.country}</span>
        <div className="mt-3 flex flex-wrap items-center gap-2"><h1 className="text-3xl font-black">{property.name}</h1><span className="flex items-center gap-1 text-sm font-bold"><Star size={15} fill="#e9b44c" stroke="#e9b44c"/>{property.rating}</span></div>
        <p className="mt-4 max-w-2xl leading-7 text-stone-600">{property.description}</p>
        <h2 className="mt-8 text-xl font-black">A few thoughtful touches</h2>
        <div className="mt-3 flex flex-wrap gap-2">{property.amenities.map(a=><span key={a} className="rounded-full bg-white px-4 py-2 text-sm text-stone-600">{a}</span>)}</div>
        <h2 className="mt-9 text-xl font-black">Choose your room</h2>
        <div className="mt-4 grid gap-3">{property.roomTypes.map(r=><button key={r.id} onClick={()=>setRoom(r.id)} className={"surface flex items-center justify-between gap-4 p-4 text-left "+(room===r.id?"border-emerald-700 ring-1 ring-emerald-700":"")}>
          <div><p className="font-bold">{r.name}</p><p className="mt-1 text-sm text-stone-500">{r.description}</p><p className="mt-2 flex items-center gap-1 text-xs text-stone-500"><Users size={13}/> Up to {r.maxGuests} guests</p></div>
          <p className="shrink-0 font-black">₹{Number(r.baseRate).toLocaleString("en-IN")}<span className="text-xs font-normal text-stone-500">/night</span></p>
        </button>)}</div>
      </section>
      <aside className="surface h-fit p-6 shadow">
        <p className="text-sm font-bold text-emerald-800">Plan your stay</p><h2 className="mt-2 text-2xl font-black">Check availability</h2>
        <label className="mt-6 block text-xs font-bold text-stone-500">CHECK IN<input type="date" className="field mt-2" value={checkIn} onChange={e=>setCheckIn(e.target.value)} min={new Date().toISOString().slice(0,10)}/></label>
        <label className="mt-4 block text-xs font-bold text-stone-500">CHECK OUT<input type="date" className="field mt-2" value={checkOut} min={checkIn||new Date().toISOString().slice(0,10)} onChange={e=>setCheckOut(e.target.value)}/></label>
        <label className="mt-4 block text-xs font-bold text-stone-500">GUESTS<select className="field mt-2" value={guests} onChange={e=>setGuests(Number(e.target.value))}>{[1,2,3,4,5,6].map(n=><option key={n} value={n}>{n} guest(s)</option>)}</select></label>
        {error&&<p role="alert" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}
        <button onClick={reserve} disabled={!room||checking} className="btn mt-6 w-full">{checking?"Checking…":"Check availability"}</button>
        <p className="mt-3 flex items-center justify-center gap-1 text-center text-xs text-stone-500"><ShieldCheck size={13}/> No payment until your room is held.</p>
      </aside>
    </div>
  </main></>;
}
