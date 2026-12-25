"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from "recharts";
import {getDb} from "@/lib/db";
import {rows,sum,today} from "@/lib/util";
export function Chart({data,label}:{data:{d:string;v:number}[];label:string}){
  return <div className="glass p-4"><h2>{label}</h2>{data.some(x=>x.v)?<ResponsiveContainer width="100%" height={200}><BarChart data={data}><XAxis dataKey="d" fontSize={11}/><YAxis width={42} fontSize={11}/><Tooltip/><Bar dataKey="v" name={label} fill="#2f5d50" radius={6}/></BarChart></ResponsiveContainer>:<p>No records yet.</p>}</div>}
export const daily=(r:any[],k:string,days:number)=>Array.from({length:days},(_,i)=>{const d=today(days-1-i);return {d:d.slice(5),v:sum(r.filter(x=>x.day===d),k)}});
export default function Dashboard(){
  const [s,setS]=useState<any>(null);const [err,setErr]=useState("");
  useEffect(()=>{const t=today();Promise.all([rows("food_entries",today(6),t),rows("water_entries",t),rows("workout_sets",t),rows("tasks",t),rows("food_expenses",t),
    getDb()!.from("body_measurements").select("weight_kg").order("day",{ascending:false}).limit(1),getDb()!.from("user_settings").select("*").maybeSingle()])
    .then(([f,w,x,k,e,b,g])=>setS({week:f,f:f.filter(r=>r.day===t),w,x,k,e,weight:b.data?.[0]?.weight_kg,g:g.data||{}}),e=>setErr(e.message))},[]);
  if(err)return <p className="glass p-5">{err}</p>;if(!s)return <p>Loading…</p>;
  const of=(v:number,g:number,u:string)=>g>0?`${v} / ${g} ${u}`:`${v} ${u}`;
  const cal=sum(s.f,"calories"),goal=Number(s.g.calories||0),pct=goal?Math.min(100,cal/goal*100):0;
  const cards=[["Protein",of(sum(s.f,"protein"),s.g.protein,"g")],["Carbs",of(sum(s.f,"carbs"),s.g.carbs,"g")],["Fat",of(sum(s.f,"fat"),s.g.fat,"g")],["Water",of(sum(s.w,"ml"),s.g.water_ml,"ml")],["Weight",s.weight?`${s.weight} kg`:"Not logged"],["Workout entries",s.x.length],["Tasks done",`${s.k.filter((t:any)=>t.done).length} / ${s.k.length}`],["Spent today",`RM ${(sum(s.f,"cost")+sum(s.e,"amount")).toFixed(2)}`]];
  return <section className="space-y-4"><h1>Overview</h1>
    <div className="glass p-5 flex items-center gap-5"><div className="size-32 rounded-full grid place-items-center" style={{background:`conic-gradient(var(--accent) ${pct}%,rgb(255 255 255/.6) 0)`}}><div className="size-24 rounded-full bg-(--bg) grid place-items-center num text-2xl">{cal}</div></div><p>{goal?`${Math.round(goal-cal)} kcal remaining of ${goal}`:<Link className="underline" href="/nutrition">Set your calorie target</Link>}</p></div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{cards.map(([a,b])=><div key={a} className="glass p-4"><p className="text-sm text-(--muted)">{a}</p><p className="num text-xl">{b}</p></div>)}</div>
    <Chart label="Calories, last 7 days" data={daily(s.week,"calories",7)}/>
    <div className="flex flex-wrap gap-2">{[["food","Add food"],["scanner","Scan food"],["water","Log water"],["body","Log weight"],["workout","Start workout"],["schedule","Add task"]].map(([h,l])=><Link key={h} href={`/${h}`} className="btn">{l}</Link>)}</div></section>
}
