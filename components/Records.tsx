"use client";
import {useCallback,useEffect,useState} from "react";
import {Star,Pencil,Copy,Trash2} from "lucide-react";
import {foods,portion,mealNow} from "@/lib/foods";
import Insights from "./Insights";
import {Plans} from "./Saved";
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
  const [day,setDay]=useState(today());const [list,setList]=useState<any[]|null>(null);const [edit,setEdit]=useState<any>({});const [note,setNote]=useState("");const [busy,setBusy]=useState(false);const [open,setOpen]=useState(false);const [find,setFind]=useState("");const [favs,setFavs]=useState<any[]>([]);
  const loadFavs=useCallback(async()=>{if(slug!=="food")return;const {data}=await getDb()!.from("ai_notes").select("id,content").eq("kind","favorite").order("created_at");
    setFavs((data||[]).flatMap(x=>{try{return [{...JSON.parse(x.content),favId:x.id}]}catch{return []}}))},[slug]);
  useEffect(()=>{loadFavs()},[loadFavs]);
  const load=useCallback(()=>rows(table,day).then(setList,e=>{setNote(e.message);setList([])}),[table,day]);
  useEffect(()=>{setList(null);setEdit({});load()},[load]);
  async function run(q:PromiseLike<{error:any}>,ok:string){setBusy(true);const {error}=await q;setBusy(false);setNote(error?error.message:ok);if(!error){setEdit({});load()}}
  const db=()=>getDb()!.from(table);
  const macros=["calories","protein","carbs","fat"];
  // The database stores totals. The form works in per-serving values.
  const scale=(v:any,by:number)=>slug!=="food"?v:{...v,...Object.fromEntries(macros.map(k=>[k,Math.round(Number(v[k]||0)*by*100)/100]))};
  const perServing=(r:any)=>scale(r,1/(Number(r.servings)||1));
  const save=(input:any)=>{const v=scale(input,Number(input.servings)||1);const o:any={day};fields.forEach(f=>{const x=v[f.k];o[f.k]=f.t==="checkbox"?!!x:x===""||x==null?(f.k==="servings"?1:f.t==="number"&&!["waist_cm","chest_cm","arm_cm","thigh_cm","body_fat"].includes(f.k)?0:null):f.t==="number"?Number(x):x;if(f.t.includes("|"))o[f.k]=x||f.t.split("|")[0]});
    run(v.id?db().update(o).eq("id",v.id):db().insert(o),"Saved")};
  async function favourite(r:any){const {name,servings,calories,protein,carbs,fat,cost}=perServing(r);
    if(favs.some(f=>f.name===name)){setNote("Already in My foods");return}
    const {error}=await getDb()!.from("ai_notes").insert({kind:"favorite",content:JSON.stringify({name,servings,calories,protein,carbs,fat,cost})});setNote(error?error.message:"Saved to My foods");loadFavs()}
  async function unfavourite(id:string){if(!confirm("Remove from My foods?"))return;const {error}=await getDb()!.from("ai_notes").delete().eq("id",id);if(error)setNote(error.message);loadFavs()}
  async function copyPrevious(){const d=new Date(day+"T00:00:00Z");d.setUTCDate(d.getUTCDate()-1);const from=d.toISOString().slice(0,10);
    try{const old=await rows(table,from);if(!old.length){setNote("No food recorded on the previous day");return}
      if(confirm(`Copy ${old.length} items from ${from}?`))run(db().insert(old.map(({id,created_at,updated_at,user_id,...r})=>({...r,day}))),"Copied")}catch(e){setNote((e as Error).message)}}
  return <section className="space-y-4"><div className="glass p-5 flex flex-wrap items-center justify-between gap-3"><h1>{title}</h1><input type="date" aria-label="Date" className="field !w-auto" value={day} onChange={e=>setDay(e.target.value||today())}/></div>
    {slug==="workout"&&list&&<Plans list={list} day={day} onLogged={load}/>}
    {slug==="water"&&<div className="flex flex-wrap gap-2">{[100,250,350,500].map(ml=><button key={ml} className="btn" disabled={busy} onClick={()=>save({ml})}>+{ml} ml</button>)}</div>}
    {slug==="food"&&<div className="glass p-5 space-y-3"><div className="flex items-center justify-between gap-2"><h2 className="!mb-0">My foods</h2><button className="chip" disabled={busy} onClick={copyPrevious}>Copy previous day</button></div>
      {favs.length?<div className="flex flex-wrap gap-2">{favs.map(f=><span key={f.favId} className="chip flex items-center gap-2"><button disabled={busy} onClick={()=>{const {favId,...x}=f;save({...x,meal:mealNow()})}}>+ {f.name} <small>{Math.round(f.calories*(f.servings||1))} kcal</small></button><button aria-label={"Remove "+f.name} onClick={()=>unfavourite(f.favId)}>✕</button></span>)}</div>
      :<p className="text-sm">Tap the star on any food below to save it here for one-tap adding.</p>}</div>}
    {slug==="food"&&<div className="glass p-5 space-y-3"><h2>Quick add</h2><input className="field" placeholder="Search food…" aria-label="Search food" value={find} onChange={e=>setFind(e.target.value)}/>
      <div className="flex flex-wrap gap-2">{foods.filter(f=>f[0].toLowerCase().includes(find.toLowerCase())).slice(0,8).map(f=><button key={f[0]} className="chip" disabled={busy} onClick={()=>save({name:`${f[0]} ${f[1]}g`,meal:mealNow(),...portion(f)})}>+ {f[0]} <small>{portion(f).calories} kcal</small></button>)}</div></div>}
    <button className="btn btn2" onClick={()=>setOpen(!open)}>{open?"Close form":"+ Add manually"}</button>
    {(open||edit.id)&&<form className="glass p-5 grid gap-3 grid-cols-2 lg:grid-cols-4 items-end" onSubmit={e=>{e.preventDefault();save(edit)}}>
      {fields.filter(f=>f.t!=="checkbox").map(f=><label key={f.k} className={"capitalize "+(["name","exercise","item","title","notes"].includes(f.k)?"col-span-2":"")}>{({weight_kg:"Weight (kg)",waist_cm:"Waist (cm)",chest_cm:"Chest (cm)",arm_cm:"Arm (cm)",thigh_cm:"Thigh (cm)",body_fat:"Body fat (%)",ml:"Amount (ml)",amount:"Amount (RM)"} as any)[f.k]||f.k}{slug==="food"&&macros.includes(f.k)?" per serving":f.k==="cost"?" (total RM)":""}
        {f.t.includes("|")?<select className="field" value={edit[f.k]??""} onChange={e=>setEdit({...edit,[f.k]:e.target.value})}>{f.t.split("|").map(o=><option key={o}>{o}</option>)}</select>
        :f.t==="checkbox"?<input type="checkbox" className="ml-2" checked={!!edit[f.k]} onChange={e=>setEdit({...edit,[f.k]:e.target.checked})}/>
        :<input className="field" type={f.t} min={f.k==="servings"?0.1:0} step="any" required={f.req&&f.k!=="servings"} value={edit[f.k]??""} onChange={e=>setEdit({...edit,[f.k]:e.target.value})}/>}</label>)}
      {slug==="food"&&<p className="col-span-full num">Total: {["calories","protein","carbs","fat"].map(k=>`${k} ${Math.round(Number(edit[k]||0)*(Number(edit.servings)||1)*10)/10}`).join(" · ")}</p>}
      <button className="btn col-span-full" disabled={busy}>{edit.id?"Save":"Add"}</button>{edit.id&&<button type="button" className="btn btn2" onClick={()=>setEdit({})}>Cancel</button>}
    </form>}
    <p role="status">{note}</p>
    {list&&<Insights slug={slug} list={list}/>}
    {!list?<p>Loading…</p>:!list.length?<div className="glass p-8 text-center">No records for this day yet.</div>:
     <div className="glass divide-y divide-black/5">{[...list].sort((a,b)=>String(a.meal).localeCompare(String(b.meal))).map(r=>{const title=r.name||r.exercise||r.item||r.title||(r.ml!=null?`${r.ml} ml`:`${r.weight_kg} kg`);
       const val=slug==="food"?`${Number(r.calories)} kcal`:slug==="expenses"?`RM ${Number(r.amount).toFixed(2)}`:slug==="workout"?`${r.sets}×${r.reps} · ${r.weight_kg} kg`:"";
       const sub=slug==="food"?`${r.meal} · P ${r.protein} · C ${r.carbs} · F ${r.fat}`:slug==="workout"?r.category:slug==="schedule"?r.time?.slice(0,5):"";
       return <div key={r.id} className="p-4 flex flex-wrap items-center gap-3">{slug==="schedule"&&<input type="checkbox" aria-label="Done" checked={r.done} onChange={()=>run(db().update({done:!r.done}).eq("id",r.id),"")}/>}
        <span className="flex-1 min-w-40"><b className={r.done?"line-through":""}>{title}</b><small className="block">{sub}</small></span><b className="num">{val}</b>
        <span className="flex gap-1">{slug==="food"&&<button className="act" aria-label="Save to My foods" onClick={()=>favourite(r)}><Star size={15}/></button>}<button className="act" aria-label="Edit" onClick={()=>setEdit(perServing(r))}><Pencil size={15}/></button><button className="act" aria-label="Duplicate" onClick={()=>{const {id,...c}=perServing(r);save(c)}}><Copy size={15}/></button><button className="act" aria-label="Delete" onClick={()=>confirm("Delete this record?")&&run(db().delete().eq("id",r.id),"Deleted")}><Trash2 size={15}/></button></span></div>})}</div>}
  </section>
}
