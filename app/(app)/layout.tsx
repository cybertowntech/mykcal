"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {LayoutGrid,Utensils,ChartPie,ScanLine,CookingPot,Dumbbell,Sparkles,Droplet,Scale,Wallet,CalendarDays,ChartLine,Settings,Menu,X} from "lucide-react";
import {getDb} from "@/lib/db";
import {sections} from "@/lib/sections";
const icons=[LayoutGrid,Utensils,ChartPie,ScanLine,CookingPot,Dumbbell,Sparkles,Droplet,Scale,Wallet,CalendarDays,ChartLine,Settings];
const groups:[string,number[]][]=[["",[0]],["Nutrition",[1,3,4,2,7]],["Fitness",[5,6,8]],["Planning",[10,9,11]],["Account",[12]]];
const base=process.env.NEXT_PUBLIC_BASE||"";
export default function Shell({children}:{children:React.ReactNode}){
  const path=usePathname().replace(/(.)\/$/,"$1");const [ok,setOk]=useState(false);const [drawer,setDrawer]=useState(false);const [side,setSide]=useState(true);const [news,setNews]=useState("");
  useEffect(()=>{if(ok)getDb()?.from("app_settings").select("announcement").maybeSingle().then(({data})=>setNews(data?.announcement||""))},[ok]);
  useEffect(()=>{const db=getDb();if(!db){if(path!=="/settings/database")location.replace(base+"/login/");else setOk(true);return}
    db.auth.getSession().then(({data})=>data.session?setOk(true):location.replace(base+"/login/"))},[path]);
  useEffect(()=>{const esc=(e:KeyboardEvent)=>e.key==="Escape"&&setDrawer(false);addEventListener("keydown",esc);return()=>removeEventListener("keydown",esc)},[]);
  if(!ok)return <p className="p-8">Loading…</p>;
  const active=(s:string)=>path===`/${s}`||(s==="settings"&&path.startsWith("/settings"));
  const menu=groups.map(([g,list])=><div key={g} className="mb-3">{g&&<p className="group">{g}</p>}{list.map(i=>{const [s,name]=sections[i],I=icons[i];
    return <Link key={name} href={`/${s}`} onClick={()=>setDrawer(false)} aria-current={active(s)?"page":undefined} className="item"><I size={18} strokeWidth={1.7}/>{name}</Link>})}</div>);
  return <>
    <header className="top"><button className="act" aria-label="Menu" onClick={()=>matchMedia("(min-width:64rem)").matches?setSide(!side):setDrawer(true)}><Menu size={20}/></button>
      <Link href="/"><img src={base+"/logo.png"} alt="MyKcal" className="w-28"/></Link>
      <span className="ml-auto text-sm text-(--muted)">{sections.find(x=>active(x[0]))?.[1]}</span></header>
    {side&&<nav className="side">{menu}</nav>}
    {drawer&&<><div className="shade" onClick={()=>setDrawer(false)}/><nav className="drawer" aria-label="Menu"><div className="flex justify-between items-center mb-3"><img src={base+"/logo.png"} alt="MyKcal" className="w-28"/><button className="act" aria-label="Close menu" autoFocus onClick={()=>setDrawer(false)}><X size={18}/></button></div>{menu}</nav></>}
    <main className={`page ${side?"with-side":""}`}><div className="mx-auto max-w-5xl">{news&&<p className="glass p-3 mb-4">{news}</p>}{children}</div></main>
  </>
}
