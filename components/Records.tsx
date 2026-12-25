"use client";
import {useCallback,useEffect,useState} from "react";
import {getDb} from "@/lib/db";
import {rows,sum,today} from "@/lib/util";
// field: "name:type" where type is text|number|time|checkbox or a|b|c options; "!" = required
export const forms:Record<string,[string,string]>={
 food:["food_entries","name:text! meal:Breakfast|Lunch|Dinner|Snacks time:time servings:number! calories:number protein:number carbs:number fat:number cost:number notes:text"],
 water:["water_entries","ml:number!"],
 workout:["workout_sets","exercise:text! category:Chest|Back|Shoulders|Biceps|Triceps|Legs|Core|Full_Body sets:number reps:number weight_kg:number minutes:number notes:text"],
 body:["body_measurements","weight_kg:number! waist_cm:number chest_cm:number arm_cm:number thigh_cm:number body_fat:number"],
 expenses:["food_expenses","item:text! amount:number!"],
 schedule:["tasks","title:text! time:time done:checkbox"]};
export default function Records({slug,title}:{slug:string;title:string}){
  const [table,spec]=forms[slug];
  const fields=spec.split(" ").map(f=>{const [k,t]=f.split(":");return {k,t:t.replace("!",""),req:t.endsWith("!")}});
  const [day,setDay]=useState(today());const [list,setList]=useState<any[]|null>(null);const [edit,setEdit]=useState<any>({});const [note,setNote]=useState("");const [busy,setBusy]=useState(false);
  const load=useCallback(()=>rows(table,day).then(setList,e=>{setNote(e.message);setList([])}),[table,day]);
  useEffect(()=>{setList(null);setEdit({});load()},[load]);
  async function run(q:PromiseLike<{error:any}>,ok:string){setBusy(true);const {error}=await q;setBusy(false);setNote(error?error.message:ok);if(!error){setEdit({});load()}}
  const db=()=>getDb()!.from(table);
  const save=(v:any)=>{const o:any={day};fields.forEach(f=>{const x=v[f.k];o[f.k]=f.t==="checkbox"?!!x:x===""||x==null?(f.k==="servings"?1:f.t==="number"&&!["waist_cm","chest_cm","arm_cm","thigh_cm","body_fat"].includes(f.k)?0:null):f.t==="number"?Number(x):x;if(f.t.includes("|"))o[f.k]=x||f.t.split("|")[0]});
    run(v.id?db().update(o).eq("id",v.id):db().insert(o),"Saved")};
  return <section className="space-y-4"><div className="glass p-5 flex flex-wrap items-center justify-between gap-3"><h1>{title}</h1><input type="date" aria-label="Date" className="field !w-auto" value={day} onChange={e=>setDay(e.target.value||today())}/></div>
    {slug==="water"&&<div className="flex flex-wrap gap-2">{[100,250,350,500].map(ml=><button key={ml} className="btn" disabled={busy} onClick={()=>save({ml})}>+{ml} ml</button>)}</div>}
    <form className="glass p-5 grid gap-3 sm:grid-cols-2" onSubmit={e=>{e.preventDefault();save(edit)}}>
      {fields.map(f=><label key={f.k} className="capitalize text-sm">{f.k.replace("_"," ")}
        {f.t.includes("|")?<select className="field" value={edit[f.k]??""} onChange={e=>setEdit({...edit,[f.k]:e.target.value})}>{f.t.split("|").map(o=><option key={o}>{o}</option>)}</select>
        :f.t==="checkbox"?<input type="checkbox" className="ml-2" checked={!!edit[f.k]} onChange={e=>setEdit({...edit,[f.k]:e.target.checked})}/>
        :<input className="field" type={f.t} min={f.k==="servings"?0.1:0} step="any" required={f.req&&f.k!=="servings"} value={edit[f.k]??""} onChange={e=>setEdit({...edit,[f.k]:e.target.value})}/>}</label>)}
      {slug==="food"&&<p className="text-sm sm:col-span-2">Enter calories, macros and cost as totals for what you ate.</p>}
      <button className="btn" disabled={busy}>{edit.id?"Save changes":"Add"}</button>{edit.id&&<button type="button" className="btn btn2" onClick={()=>setEdit({})}>Cancel</button>}
    </form>
    <p role="status">{note}</p>
    {slug==="food"&&list&&<p className="num">{sum(list,"calories")} kcal, P {sum(list,"protein")} g, C {sum(list,"carbs")} g, F {sum(list,"fat")} g</p>}
    {!list?<p>Loading…</p>:!list.length?<p className="glass p-5">Nothing recorded on this day yet.</p>:
     [...list].sort((a,b)=>String(a.meal).localeCompare(String(b.meal))).map(r=><div key={r.id} className="glass p-4 flex flex-wrap justify-between gap-2"><span>{fields.filter(f=>r[f.k]!=null&&r[f.k]!==""&&r[f.k]!==0).map(f=>f.t==="checkbox"?(r[f.k]?"Done":"To do"):`${f.k.replace("_"," ")}: ${r[f.k]}`).join(", ")}</span>
       <span className="flex gap-3 text-sm underline"><button onClick={()=>setEdit(r)}>Edit</button><button onClick={()=>{const {id,...c}=r;save(c);}}>Duplicate</button><button onClick={()=>confirm("Delete this record?")&&run(db().delete().eq("id",r.id),"Deleted")}>Delete</button></span></div>)}
  </section>
}
