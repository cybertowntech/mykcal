"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {LayoutGrid,Utensils,ChartPie,ScanLine,CookingPot,Dumbbell,Sparkles,Droplet,Scale,Wallet,CalendarDays,ChartLine,Settings,Menu} from "lucide-react";
import {getDb} from "@/lib/db";
import {sections} from "@/lib/sections";
const icons=[LayoutGrid,Utensils,ChartPie,ScanLine,CookingPot,Dumbbell,Sparkles,Droplet,Scale,Wallet,CalendarDays,ChartLine,Settings];
export default function Shell({children}:{children:React.ReactNode}){
  const path=usePathname().replace(/(.)\/$/,"$1");const [ok,setOk]=useState(false);const [more,setMore]=useState(false);
  useEffect(()=>{const db=getDb();if(!db){if(path!=="/settings/database")location.replace(process.env.NEXT_PUBLIC_BASE+"/login/");else setOk(true);return}
    db.auth.getSession().then(({data})=>data.session?setOk(true):location.replace(process.env.NEXT_PUBLIC_BASE+"/login/"))},[path]);
  if(!ok)return <p className="p-8">Loading…</p>;
  const links=(list:number[])=>list.map(i=>{const [s,name]=sections[i],I=icons[i],on=path===`/${s}`||(s==="settings"&&path.startsWith("/settings"));
    return <Link key={name} href={`/${s}`} onClick={()=>setMore(false)} aria-current={on?"page":undefined} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm ${on?"bg-white/70 font-semibold shadow-sm":"text-(--muted)"}`}><I size={18} strokeWidth={1.6}/>{name}</Link>});
  const all=sections.map((_,i)=>i);
  return <div className="md:flex gap-6 p-4">
    <nav className="glass hidden md:block w-60 shrink-0 self-start sticky top-4 p-3 max-h-[calc(100dvh-2rem)] overflow-auto"><img src={(process.env.NEXT_PUBLIC_BASE||"")+"/logo.png"} alt="MyKcal" className="w-36 mx-3 my-3"/>{links(all)}</nav>
    <main className="flex-1 min-w-0 pb-28 md:pt-2"><img src={(process.env.NEXT_PUBLIC_BASE||"")+"/logo.png"} alt="MyKcal" className="md:hidden w-32 mb-4"/>{children}</main>
    {more&&<div className="glass md:hidden fixed inset-x-3 bottom-24 z-20 grid grid-cols-2 p-3">{links(all)}</div>}
    <nav className="glass md:hidden fixed inset-x-3 z-20 flex justify-around p-2" style={{bottom:"max(.75rem, env(safe-area-inset-bottom))"}}>
      {[0,1,5,7].map(i=>{const I=icons[i],[s,name]=sections[i];return <Link key={i} href={`/${s}`} aria-label={name} className={`rounded-2xl p-3 ${path===`/${s}`?"bg-white/70":""}`}><I size={22}/></Link>})}
      <button aria-label="All sections" aria-expanded={more} className="p-3" onClick={()=>setMore(!more)}><Menu size={22}/></button>
    </nav>
  </div>
}
