"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {Flame,Scale,Dumbbell,Wallet,CheckCheck,ScanLine,Droplet} from "lucide-react";
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from "recharts";
import {getDb} from "@/lib/db";
import {rows,sum,today} from "@/lib/util";
export function Chart({data,label}:{data:{d:string;v:number}[];label:string}){
  return <div className="glass p-4"><h2>{label}</h2>{data.some(x=>x.v)?<ResponsiveContainer width="100%" height={200}><BarChart data={data}><XAxis dataKey="d" fontSize={11}/><YAxis width={42} fontSize={11}/><Tooltip/><Bar dataKey="v" name={label} fill="#2f5d50" radius={6}/></BarChart></ResponsiveContainer>:<p>No records yet.</p>}</div>}
export const daily=(r:any[],k:string,days:number)=>Array.from({length:days},(_,i)=>{const d=today(days-1-i);return {d:d.slice(5),v:sum(r.filter(x=>x.day===d),k)}});
export default function Dashboard(){
  const [s,setS]=useState<any>(null);const [err,setErr]=useState("");
  const load=()=>{const t=today();return Promise.all([rows("food_entries",today(29),t),rows("water_entries",t),rows("workout_sets",today(6),t),rows("tasks",t),rows("food_expenses",t),
    getDb()!.from("body_measurements").select("weight_kg").order("day",{ascending:false}).limit(1),getDb()!.from("user_settings").select("*").maybeSingle()])
    .then(([f,w,x,k,e,b,g])=>setS({all:f,f:f.filter(r=>r.day===t),w,x,k,e,weight:b.data?.[0]?.weight_kg,g:g.data||{}}),e=>setErr(e.message))};
  useEffect(()=>{load()},[]);
  if(err)return <p className="glass p-5">{err}</p>;if(!s)return <div className="glass p-8 animate-pulse">Loading…</div>;
  const cal=sum(s.f,"calories"),goal=Number(s.g.calories||0),pct=goal?Math.min(100,cal/goal*100):0,water=sum(s.w,"ml"),wg=Number(s.g.water_ml)||2000;
  let streak=0;for(let i=s.f.length?0:1;i<30&&s.all.some((r:any)=>r.day===today(i));i++)streak++;
  const bar=(label:string,v:number,g:number,c:string,u="g")=><div key={label}><div className="flex justify-between text-sm"><span>{label}</span><span className="num">{v}{g?` / ${g}`:""} {u}</span></div><div className="bar"><i style={{width:`${g?Math.min(100,v/g*100):0}%`,background:c}}/></div></div>;
  const tiles:[any,string,string|number,string][]=[[Flame,"Streak",`${streak} hari`,"food"],[Scale,"Berat",s.weight?`${s.weight} kg`:"Log","body"],[Dumbbell,"Workout 7 hari",new Set(s.x.map((r:any)=>r.day)).size+" hari","workout"],[Wallet,"Belanja hari ini",`RM ${(sum(s.f,"cost")+sum(s.e,"amount")).toFixed(2)}`,"expenses"],[CheckCheck,"Tugasan",`${s.k.filter((t:any)=>t.done).length}/${s.k.length}`,"schedule"],[ScanLine,"AI Scanner","Scan","scanner"]];
  return <section className="space-y-4">
    <header><p className="text-(--muted)">{new Intl.DateTimeFormat("ms-MY",{timeZone:"Asia/Kuala_Lumpur",dateStyle:"full"}).format()}</p><h1 className="!text-3xl">Hari ini</h1></header>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="glass p-6 flex flex-wrap items-center justify-center gap-6"><div className="ring" style={{"--p":pct+"%"} as any}><div><b className="num text-3xl">{cal}</b><small>{goal?`daripada ${goal} kcal`:"kcal"}</small></div></div>
        <div className="flex-1 min-w-52 space-y-3">{bar("Protein",sum(s.f,"protein"),s.g.protein,"#4650d8")}{bar("Karbo",sum(s.f,"carbs"),s.g.carbs,"#e59a3a")}{bar("Lemak",sum(s.f,"fat"),s.g.fat,"#d9587a")}
          {goal?<p className="text-sm">{cal<=goal?`Baki ${Math.round(goal-cal)} kcal`:`Lebih ${Math.round(cal-goal)} kcal`}</p>:<Link className="btn" href="/nutrition">Set target</Link>}</div></div>
      <div className="glass p-6 space-y-4"><h2>Air</h2>{bar("Diminum",water,wg,"#2a9fd6","ml")}<div className="flex flex-wrap gap-2">{[200,350,500].map(ml=><button key={ml} className="btn btn2" onClick={async()=>{const {error}=await getDb()!.from("water_entries").insert({ml,day:today()});error?setErr(error.message):load()}}><Droplet size={16}/>&nbsp;+{ml}</button>)}</div>
        <h2>Makanan terkini</h2>{s.f.length?s.f.slice(-3).reverse().map((r:any)=><div key={r.id} className="flex justify-between text-sm"><span>{r.name}</span><span className="num">{Number(r.calories)} kcal</span></div>):<Link className="underline text-sm" href="/food">Belum ada. Tambah makanan pertama</Link>}</div></div>
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">{tiles.map(([I,a,b,h])=><Link key={a} href={`/${h}`} className="glass tile p-4"><span className="ico"><I size={20}/></span><span><small>{a}</small><b className="num">{b}</b></span></Link>)}</div>
    <Chart label="Kalori 7 hari" data={daily(s.all,"calories",7)}/></section>
}
