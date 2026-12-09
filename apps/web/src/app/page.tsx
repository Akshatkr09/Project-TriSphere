"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { api } from "@/lib/api";
import { ArrowRight, CalendarDays, MapPin, ShieldCheck, Sparkles, Star } from "lucide-react";

type Stay = { id:string; slug:string; name:string; city:string; country:string; description:string; imageUrl:string; rating:string; roomTypes:{baseRate:string}[] };
const destinations=[
  {name:"Goa",sub:"Coast, calm & sunshine",image:"https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900"},
  {name:"Shimla",sub:"Slow days in the hills",image:"https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900"},
  {name:"Jaipur",sub:"Colourful city escapes",image:"https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=900"}
];

export default function Home(){
  const router=useRouter();
  const [destination,setDestination]=useState("");
  const [checkIn,setCheckIn]=useState("");
  const [checkOut,setCheckOut]=useState("");
  const [guests,setGuests]=useState("2");
  const [stays,setStays]=useState<Stay[]>([]);
  const [loading,setLoading]=useState(true);
  const [loadError,setLoadError]=useState("");

  useEffect(()=>{
    api<{items:Stay[]}>("/properties?limit=6")
      .then(r=>setStays(r.items))
      .catch(e=>setLoadError(e.message||"Could not load stays."))
      .finally(()=>setLoading(false));
  },[]);

  function search(){
    if(checkIn&&checkOut&&checkOut<=checkIn){setLoadError("Check-out must be after check-in.");return;}
    router.push("/search?"+new URLSearchParams({q:destination,checkIn,checkOut,guests}).toString());
  }

  return <><Header/><main>
    <section className="overflow-hidden bg-[#e9f0e9]">
      <div className="container grid gap-10 py-14 md:grid-cols-[1.04fr_.96fr] md:items-center md:py-20">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-emerald-900"><Sparkles size={15}/>Thoughtful stays, better journeys</div>
          <h1 className="max-w-xl text-5xl font-black leading-[1.05] tracking-tight md:text-6xl">A little closer to <span className="text-emerald-800">somewhere</span> wonderful.</h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-stone-600">Discover places to stay, compare rooms and book your next getaway with confidence.</p>
          <div className="mt-9 grid gap-3 rounded-2xl bg-white p-4 shadow-xl md:grid-cols-[1.3fr_1fr_1fr_.7fr_auto]">
            <label className="text-xs font-bold text-stone-500">DESTINATION<input className="field mt-2" value={destination} onChange={e=>setDestination(e.target.value)} placeholder="City or destination"/></label>
            <label className="text-xs font-bold text-stone-500">CHECK IN<input className="field mt-2" type="date" min={new Date().toISOString().slice(0,10)} value={checkIn} onChange={e=>setCheckIn(e.target.value)}/></label>
            <label className="text-xs font-bold text-stone-500">CHECK OUT<input className="field mt-2" type="date" min={checkIn||new Date().toISOString().slice(0,10)} value={checkOut} onChange={e=>setCheckOut(e.target.value)}/></label>
            <label className="text-xs font-bold text-stone-500">GUESTS<select className="field mt-2" value={guests} onChange={e=>setGuests(e.target.value)}>{[1,2,3,4,5,6].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
            <button onClick={search} className="btn self-end">Search <ArrowRight className="ml-1 inline" size={16}/></button>
          </div>
          {loadError&&<p className="mt-3 text-sm text-red-700">{loadError}</p>}
          <p className="mt-3 text-xs text-stone-500">Browse freely. Sign in only when you're ready to book.</p>
        </div>
        <div className="relative min-h-[330px]">
          <img className="absolute inset-0 h-full w-full rounded-[34px] object-cover shadow-2xl" src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1200" alt="Peaceful tropical coastline"/>
          <div className="absolute bottom-5 left-5 rounded-2xl bg-white p-4 shadow-xl"><p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Make room for wonder</p><p className="mt-1 text-lg font-bold">Your next escape starts here.</p></div>
        </div>
      </div>
    </section>

    <section className="container py-14">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-bold uppercase tracking-widest text-emerald-800">Handpicked for your next trip</p><h2 className="mt-2 text-3xl font-black">Explore available stays</h2><p className="mt-2 text-stone-500">A few places to get your plans started.</p></div><button onClick={()=>router.push("/search")} className="text-sm font-bold text-emerald-800 hover:underline">View all stays <ArrowRight className="ml-1 inline" size={15}/></button></div>
      {loading?<p className="py-12 text-center text-stone-500">Loading stays…</p>:stays.length===0?<p className="surface mt-7 p-6 text-sm text-stone-600">{loadError||"No stays are available right now. Please check back soon."}</p>:<div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stays.slice(0,6).map(stay=><article key={stay.id} className="surface overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
          <img src={stay.imageUrl} alt={stay.name} className="h-52 w-full object-cover"/>
          <div className="p-5"><div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold text-stone-500">{stay.city}, {stay.country}</span><span className="flex items-center gap-1 text-xs font-bold"><Star size={13} fill="#e9b44c" stroke="#e9b44c"/>{stay.rating}</span></div><h3 className="mt-2 text-lg font-black">{stay.name}</h3><p className="mt-1 line-clamp-2 min-h-10 text-sm text-stone-500">{stay.description}</p><div className="mt-4 flex items-end justify-between"><p><span className="text-xs text-stone-500">From</span><br/><strong className="text-xl">₹{Math.min(...stay.roomTypes.map(r=>Number(r.baseRate))).toLocaleString("en-IN")}</strong><span className="text-xs text-stone-500"> / night</span></p><button className="btn" onClick={()=>router.push("/property/"+stay.slug)}>View stay</button></div></div>
        </article>)}
      </div>}
    </section>

    <section className="container pb-14"><p className="text-sm font-bold uppercase tracking-widest text-emerald-800">Find your kind of getaway</p><h2 className="mt-2 text-3xl font-black">Popular destinations</h2><div className="mt-7 grid gap-5 md:grid-cols-3">{destinations.map(d=><button key={d.name} onClick={()=>router.push("/search?q="+encodeURIComponent(d.name))} className="group relative h-64 overflow-hidden rounded-2xl text-left"><img src={d.image} alt={d.name} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"/><div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent"/><div className="absolute bottom-5 left-5 text-white"><p className="text-2xl font-black">{d.name}</p><p className="text-sm text-white/80">{d.sub}</p></div></button>)}</div></section>

    <section className="border-y bg-white py-10"><div className="container grid gap-8 md:grid-cols-3">{[[ShieldCheck,"Clear booking details","Know what you're booking before you confirm."],[CalendarDays,"Availability by date","Check room availability for your selected nights."],[MapPin,"Your trips, together","Find confirmed reservations in one place."]].map(([Icon,title,desc]:any)=><div key={title} className="flex gap-4"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Icon size={22}/></div><div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm leading-6 text-stone-500">{desc}</p></div></div>)}</div></section>
  </main><footer className="container py-8 text-sm text-stone-500">© 2026 TripSphere · Plan well. Travel freely.</footer></>;
}
