"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Compass, UserRound, LogOut } from "lucide-react";

export default function Header() {
  const [signedIn, setSignedIn] = useState(false);
  const [role, setRole] = useState("");
  const router = useRouter();

  useEffect(() => {
    setSignedIn(Boolean(localStorage.getItem("trisphere_token")));
    setRole(localStorage.getItem("trisphere_role") || "");
  }, []);

  function signOut() {
    localStorage.removeItem("trisphere_token");
    localStorage.removeItem("trisphere_role");
    setSignedIn(false);
    setRole("");
    router.push("/");
    router.refresh();
  }

  return <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
    <div className="container flex h-16 items-center justify-between">
      <Link href="/" className="flex items-center gap-2 text-xl font-black tracking-tight"><span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-800 text-white"><Compass size={20}/></span>TripSphere</Link>
      <nav className="flex items-center gap-3 text-sm font-semibold sm:gap-6">
        <Link href="/search" className="hover:text-emerald-800">Explore stays</Link>
        {signedIn ? <>
          <Link href="/trips" className="hover:text-emerald-800">My trips</Link>
          {["PROPERTY_MANAGER","SUPPORT","ADMIN"].includes(role)&&<Link href="/manager" className="hidden hover:text-emerald-800 md:block">Manage property</Link>}
          <button onClick={signOut} className="flex items-center gap-2 rounded-full border px-3 py-2 hover:bg-stone-50"><LogOut size={15}/>Sign out</button>
        </> : <Link href="/login" className="flex items-center gap-2 rounded-full border px-4 py-2 hover:bg-stone-50"><UserRound size={16}/>Sign in</Link>}
      </nav>
    </div>
  </header>;
}
