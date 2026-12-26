"use client";
import {useCallback,useEffect,useState} from "react";
import {getDb} from "@/lib/db";
export const tidy=(s:string)=>s.replace(/\*\*|^#+\s*|^---+$/gm,"");
export const savePlan=(name:string,items:any[])=>getDb()!.from("ai_notes").insert({kind:"routine",content:JSON.stringify({name,items:items.map(({exercise,category,sets,reps,weight_kg,minutes,notes})=>({exercise,category,sets,reps,weight_kg,minutes,notes}))})});
function useNotes(kind:string,dep:unknown){const [list,setList]=useState<any[]>([]);const [err,setErr]=useState("");
  const load=useCallback(()=>getDb()!.from("ai_notes").select("*").eq("kind",kind).order("created_at",{ascending:false}).then(({data,error})=>{setList(data||[]);setErr(error?.message||"")}),[kind]);
  useEffect(()=>{load()},[load,dep]);
  const remove=async(id:string)=>{if(!confirm("Delete this saved item?"))return;const {error}=await getDb()!.from("ai_notes").delete().eq("id",id);if(error)setErr(error.message);load()};
  return {list,err,load,remove}}
export function Notes({kind,dep}:{kind:string;dep:unknown}){
  const {list,err,remove}=useNotes(kind,dep);
  return <div className="glass p-5 space-y-2"><h2>Saved</h2><p role="status">{err}</p>{!list.length&&<p className="text-sm">Nothing saved yet. Ask the AI, then press Save.</p>}
    {list.map(n=><details key={n.id} className="border-t border-black/5 pt-2"><summary>{n.day} · {tidy(n.content).trim().split("\n")[0].slice(0,60)}</summary><p className="whitespace-pre-wrap py-2">{tidy(n.content)}</p><button className="chip" onClick={()=>remove(n.id)}>Delete</button></details>)}</div>
}
export function Plans({list,day,onLogged}:{list:any[];day:string;onLogged:()=>void}){
  const {list:plans,err,load,remove}=useNotes("routine",day);const [name,setName]=useState("");const [note,setNote]=useState("");
  const done=(e:{message:string}|null,ok:string)=>{setNote(e?e.message:ok);return !e};
  return <div className="glass p-5 space-y-3"><h2>My workout plans</h2><p role="status">{note||err}</p>
    {plans.map(p=>{let x:any;try{x=JSON.parse(p.content)}catch{return null}return <div key={p.id} className="flex flex-wrap items-center gap-2 border-t border-black/5 pt-3">
      <span className="flex-1 min-w-48"><b>{x.name}</b><small className="block">{x.items.map((i:any)=>`${i.exercise} ${i.sets?`${i.sets}×${i.reps}`:i.minutes?`${i.minutes} min`:""}`).join(", ")}</small></span>
      <button className="btn" onClick={async()=>{const {error}=await getDb()!.from("workout_sets").insert(x.items.map((i:any)=>({...i,day})));if(done(error,"Added to "+day))onLogged()}}>Log</button><button className="chip" onClick={()=>remove(p.id)}>Delete</button></div>})}
    {!plans.length&&<p className="text-sm">No plans yet. Add exercises for a day, then save them here as a plan.</p>}
    {!!list.length&&<div className="flex gap-2"><input className="field !mt-0" aria-label="Plan name" placeholder="Plan name, e.g. Push day" value={name} onChange={e=>setName(e.target.value)}/><button className="btn shrink-0" disabled={!name.trim()} onClick={async()=>{const {error}=await savePlan(name.trim(),list);if(done(error,"Plan saved")){setName("");load()}}}>Save this day</button></div>}
  </div>
}
