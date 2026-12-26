"use client";
import {useEffect,useState} from "react";
import {getDb} from "@/lib/db";
import {rows,sum,today} from "@/lib/util";
import {Chart,daily} from "./Dashboard";
const chart:Record<string,[string,string,string]>={food:["food_entries","calories","Calories"],water:["water_entries","ml","Water (ml)"],workout:["workout_sets","sets","Sets"],body:["body_measurements","weight_kg","Weight (kg)"],expenses:["food_expenses","amount","Other spending (RM)"]};
export default function Insights({slug,list}:{slug:string;list:any[]}){
  const [h,setH]=useState<any[]>([]);const [g,setG]=useState<any>({});const c=chart[slug];
  useEffect(()=>{if(!c)return;rows(c[0],today(29),today()).then(setH,()=>{});getDb()!.from("user_settings").select("*").maybeSingle().then(({data})=>setG(data||{}))},[slug,list]);
  const last=h.at(-1),first=h[0],of=(v:number,t:any,u:string)=>Number(t)?`${v} / ${t} ${u}`:`${v} ${u}`;
  const stats:[string,string|number][]=slug==="food"?[["Calories",of(sum(list,"calories"),g.calories,"")],["Protein",of(sum(list,"protein"),g.protein,"g")],["Carbs",of(sum(list,"carbs"),g.carbs,"g")],["Fat",of(sum(list,"fat"),g.fat,"g")]]
   :slug==="water"?[["This day",of(sum(list,"ml"),g.water_ml,"ml")],["Drinks",list.length],["30-day total",`${Math.round(sum(h,"ml")/100)/10} L`]]
   :slug==="workout"?[["Exercises",list.length],["Sets",sum(list,"sets")],["Volume",`${Math.round(list.reduce((a,x)=>a+x.sets*x.reps*x.weight_kg,0))} kg`],["Minutes",sum(list,"minutes")]]
   :slug==="body"?[["Latest",last?`${last.weight_kg} kg`:"–"],["30-day change",last?`${Math.round((last.weight_kg-first.weight_kg)*10)/10} kg`:"–"],["Entries",h.length]]
   :slug==="expenses"?[["This day",`RM ${sum(list,"amount").toFixed(2)}`],["30 days",`RM ${sum(h,"amount").toFixed(2)}`],["Monthly budget",g.budget>0?`RM ${g.budget}`:"Not set"]]
   :[["Tasks",list.length],["Done",list.filter(x=>x.done).length],["Remaining",list.filter(x=>!x.done).length]];
  return <><div className="stats">{stats.map(([a,b])=><div key={a} className="glass p-4"><small>{a}</small><b className="num block text-lg">{b}</b></div>)}</div>
    {c&&<Chart label={c[2]+", last 30 days"} data={slug==="body"?h.map(r=>({d:r.day.slice(5),v:Number(r.weight_kg)})):daily(h,c[1],30)}/>}</>
}
