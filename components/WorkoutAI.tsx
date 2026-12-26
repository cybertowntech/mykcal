"use client";
import {useState} from "react";
import {z} from "zod";
import {getDb} from "@/lib/db";
import {savePlan} from "./Saved";
import {ai,today} from "@/lib/util";
const num=z.coerce.number().min(0).catch(0);
const Item=z.object({day:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),exercise:z.string().min(1),category:z.enum(["Chest","Back","Shoulders","Biceps","Triceps","Legs","Core","Full_Body"]).catch("Full_Body"),sets:num,reps:num,weight_kg:num,minutes:num,notes:z.string().catch("")});
type Row=z.infer<typeof Item>;
export default function WorkoutAI({onSaved}:{onSaved:()=>void}){
  const [q,setQ]=useState("");const [list,setList]=useState<Row[]>([]);const [busy,setBusy]=useState(false);const [note,setNote]=useState("");
  const read=async()=>{setBusy(true);setNote("");setList([]);try{
    const weekday=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kuala_Lumpur",weekday:"long"}).format();
    const text=await ai({mode:"workout",q,context:`Today is ${weekday} ${today()}.`});
    setList(z.object({items:z.array(Item).min(1).max(60)}).parse(JSON.parse(text.match(/\{[\s\S]*\}/)![0])).items)
  }catch(e){setNote(e instanceof z.ZodError||e instanceof SyntaxError||e instanceof TypeError?"Could not read the AI reply. Try rewording your routine.":(e as Error).message)}setBusy(false)};
  const change=(i:number,k:keyof Row,v:string)=>setList(list.map((r,n)=>n===i?{...r,[k]:k==="day"?v:Number(v)}:r));
  const save=async()=>{setBusy(true);const {error}=await getDb()!.from("workout_sets").insert(list);setBusy(false);if(error)setNote(error.message);else{setList([]);setQ("");setNote("Saved. Pick a date below to see each day.");onSaved()}};
  return <div className="glass p-5 space-y-3"><h2>Fill with AI</h2>
    <textarea className="field" rows={3} aria-label="Describe your routine" placeholder="e.g. Monday and Thursday: push ups 3x12, dumbbell press 3x10 10kg. Saturday: 30 min run" value={q} onChange={e=>setQ(e.target.value)}/>
    <button className="btn w-full" disabled={busy||!q.trim()} onClick={read}>{busy?"Working…":"Create routine"}</button><p role="status">{note}</p>
    {list.map((r,i)=><div key={i} className="space-y-2 border-t border-black/5 pt-3">
      <div className="flex items-center justify-between gap-2"><span><b>{r.exercise}</b><small className="block">{r.category.replace("_"," ")} {r.notes}</small></span><button className="act" aria-label={"Remove "+r.exercise} onClick={()=>setList(list.filter((_,n)=>n!==i))}>✕</button></div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2"><label>Date<input type="date" className="field" value={r.day} onChange={e=>change(i,"day",e.target.value)}/></label>
        {(["sets","reps","weight_kg","minutes"] as const).map(k=><label key={k} className="capitalize">{k==="weight_kg"?"kg":k}<input type="number" min="0" className="field" value={r[k]} onChange={e=>change(i,k,e.target.value)}/></label>)}</div></div>)}
    {!!list.length&&<button className="btn btn2 w-full" disabled={busy} onClick={async()=>{const {error}=await savePlan(q.trim().slice(0,40)||"My plan",list);setNote(error?error.message:"Saved to My workout plans");if(!error)onSaved()}}>Save as reusable plan</button>}
    {!!list.length&&<button className="btn w-full" disabled={busy} onClick={save}>Save {list.length} entries</button>}
  </div>
}
