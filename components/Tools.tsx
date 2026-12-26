"use client";
import {useEffect,useState} from "react";
import {getDb} from "@/lib/db";
import {ai,rows,sum,today} from "@/lib/util";
import {Notes,tidy} from "./Saved";
import {foods,mealNow} from "@/lib/foods";
import {tables,sql} from "@/lib/schema";
import {Chart,daily} from "./Dashboard";
export function Nutrition(){
  const [p,setP]=useState({age:"",height:"",weight:"",sex:"male",activity:"1.375",goal:"0"});
  const [t,setT]=useState<any>({calories:0,protein:0,carbs:0,fat:0,water_ml:0,budget:0});const [note,setNote]=useState("");
  useEffect(()=>{getDb()!.from("user_settings").select("*").maybeSingle().then(({data})=>data&&setT((o:any)=>Object.fromEntries(Object.keys(o).map(k=>[k,data[k]]))))},[]);
  const calc=()=>{const a=+p.age,h=+p.height,w=+p.weight;if(a<18||!h||!w){setNote("Enter adult age (18+), height and weight.");return}
    const bmr=10*w+6.25*h-5*a+(p.sex==="male"?5:-161),tdee=bmr*+p.activity,c=Math.round(Math.max(tdee+ +p.goal,bmr)),protein=Math.round(1.6*w),fat=Math.round(c*.27/9);
    setT({...t,calories:c,protein,fat,carbs:Math.max(0,Math.round((c-protein*4-fat*9)/4))});setNote(`BMI ${(w/(h/100)**2).toFixed(1)}, BMR ${Math.round(bmr)}, TDEE ${Math.round(tdee)}. These are Mifflin-St Jeor estimates, not medical advice.`)};
  const sel=(k:"sex"|"activity"|"goal",o:string[][])=><label className="capitalize">{k}<select className="field" value={p[k]} onChange={e=>setP({...p,[k]:e.target.value})}>{o.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>;
  return <section className="glass p-5 grid gap-3 grid-cols-2 lg:grid-cols-3 items-end"><h1 className="col-span-full">Nutrition</h1><h2 className="col-span-full !mb-0">1. Calculate</h2>
    {(["age","height","weight"] as const).map(k=><label key={k} className="capitalize">{k}{k==="height"?" (cm)":k==="weight"?" (kg)":""}<input type="number" className="field" value={p[k]} onChange={e=>setP({...p,[k]:e.target.value})}/></label>)}
    {sel("sex",[["male","Male"],["female","Female"]])}{sel("activity",[["1.2","Sedentary"],["1.375","Light"],["1.55","Moderate"],["1.725","Very active"]])}{sel("goal",[["-400","Lose weight"],["0","Maintain"],["250","Build muscle"]])}
    <button className="btn btn2" onClick={calc}>Calculate</button><p role="status" className="col-span-full">{note}</p><h2 className="col-span-full !mb-0">2. Your daily targets</h2>
    {Object.keys(t).map(k=><label key={k} className="capitalize">{({water_ml:"Water target (ml)",budget:"Monthly budget (RM)"} as any)[k]||k+" target"}<input type="number" min="0" className="field" value={t[k]} onChange={e=>setT({...t,[k]:e.target.value})}/></label>)}
    <button className="btn col-span-full" onClick={async()=>{const db=getDb()!,{data}=await db.auth.getUser();const {error}=await db.from("user_settings").upsert({...t,user_id:data.user!.id},{onConflict:"user_id"});setNote(error?.message||"Targets saved")}}>Save targets</button></section>
}
async function context(){const from=today(29),t=today();const names=["food_entries","water_entries","workout_sets","body_measurements","tasks"];
  const d=await Promise.all(names.map(n=>rows(n,from,t)));const g=(await getDb()!.from("user_settings").select("*").maybeSingle()).data;
  return JSON.stringify({today:t,targets:g,...Object.fromEntries(names.map((n,i)=>[n,d[i].slice(-80).map(({id,user_id,created_at,updated_at,...r})=>r)]))})}
async function shrink(f:File){const b=await createImageBitmap(f),s=Math.min(1,768/Math.max(b.width,b.height)),c=document.createElement("canvas");c.width=b.width*s;c.height=b.height*s;c.getContext("2d")!.drawImage(b,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.8).split(",")[1]}
export function Assistant({mode,title,hint}:{mode:string;title:string;hint:string}){
  const [q,setQ]=useState("");const [img,setImg]=useState<string>();const [out,setOut]=useState("");const [food,setFood]=useState<any>(null);const [busy,setBusy]=useState(false);const [note,setNote]=useState("");const [saved,setSaved]=useState(0);
  const go=async()=>{setBusy(true);setNote("");setFood(null);setOut("");try{const text=await ai({mode,q,image:img,context:mode==="scan"?"Reference per 100g [name,typical grams,kcal,protein,carbs,fat]: "+JSON.stringify(foods):await context()});
    if(mode==="scan"){const j=JSON.parse(text.match(/\{[\s\S]*\}/)![0]);setFood(j.items.map((x:any)=>({...x,base:x})))}else setOut(text)}catch(e){setNote((e as Error).message)}setBusy(false)};
  const insert=async(table:string,v:object,ok:string)=>{const {error}=await getDb()!.from(table).insert(v);setNote(error?.message||ok);if(!error){setFood(null);setSaved(n=>n+1)}};
  const grams=(i:number,g:string)=>setFood(food.map((x:any,n:number)=>n!==i?x:{...x,grams:g,...Object.fromEntries(["calories","protein","carbs","fat"].map(k=>[k,Math.round(x.base[k]*Number(g)/(x.base.grams||1)*10)/10]))}));
  const ideas:Record<string,string[]>={meal:["Cheap high-protein day under RM15","Quick meals with eggs, rice and vegetables"],coach:["3-day beginner plan with dumbbells","Bodyweight plan, 30 minutes"],chat:["How was my week?","What should I improve?"]};
  return <><section className="glass p-5 space-y-3"><h1>{title}</h1>
    <div className="flex flex-wrap gap-2">{ideas[mode]?.map(x=><button key={x} className="chip" onClick={()=>setQ(x)}>{x}</button>)}</div>
    {mode==="scan"&&<label className="drop">{img?<img src={"data:image/jpeg;base64,"+img} alt="Preview"/>:<span>Take or choose a food photo</span>}<input type="file" accept="image/*" className="sr-only" onChange={async e=>{const f=e.target.files?.[0];setImg(f?await shrink(f):undefined)}}/></label>}
    <textarea className="field" rows={3} aria-label={hint} placeholder={mode==="scan"?"e.g. 1 scoop rice, 1 boiled egg, 1 fried chicken thigh":hint} value={q} onChange={e=>setQ(e.target.value)}/>
    <button className="btn w-full" disabled={busy||(!q&&!img)} onClick={go}>{busy?"Analysing…":"Ask AI"}</button><p role="status">{note}</p>
    {food&&<div className="space-y-2"><p className="text-sm">AI estimate. Correct the grams and the values update.</p>{food.map((x:any,i:number)=><div key={i} className="flex items-center gap-3"><span className="flex-1"><b>{x.name}</b><small className="block">{x.calories} kcal · P {x.protein} · C {x.carbs} · F {x.fat}</small></span><input type="number" min="0" aria-label={"Gram "+x.name} className="field !w-24" value={x.grams} onChange={e=>grams(i,e.target.value)}/>g<button className="act" aria-label="Remove" onClick={()=>setFood(food.filter((_:any,n:number)=>n!==i))}>✕</button></div>)}
      <p className="num text-xl">Total {Math.round(sum(food,"calories"))} kcal</p><button className="btn w-full" disabled={!food.length} onClick={()=>insert("food_entries",food.map((x:any)=>({name:`${x.name} ${x.grams}g`,calories:x.calories,protein:x.protein,carbs:x.carbs,fat:x.fat,meal:mealNow(),notes:"AI estimate"})),"Saved to diary")}>Save to diary</button></div>}
    {out&&<><p className="whitespace-pre-wrap">{tidy(out)}</p><button className="btn btn2" onClick={()=>insert("ai_notes",{kind:mode,content:out},"Saved")}>Save</button></>}</section>
    {mode!=="scan"&&<Notes kind={mode} dep={saved}/>}</>
}
export function Analytics(){
  const [n,setN]=useState(7);const [d,setD]=useState<any[][]|null>(null);const [err,setErr]=useState("");
  useEffect(()=>{setD(null);Promise.all(["food_entries","water_entries","workout_sets","body_measurements","food_expenses"].map(t=>rows(t,today(n-1),today()))).then(setD,e=>setErr(e.message))},[n]);
  const csv=async(t:string)=>{const r=await rows(t,today(n-1),today());if(!r.length){setErr("No records to export");return}const cell=(v:any)=>{let s=String(v??"");if(/^[=+\-@]/.test(s))s="'"+s;return `"${s.replace(/"/g,'""')}"`};
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([[Object.keys(r[0]).join(","),...r.map(x=>Object.values(x).map(cell).join(","))].join("\n")],{type:"text/csv"}));a.download=t+".csv";a.click()};
  return <section className="space-y-4"><h1>Analytics</h1><div className="flex gap-2">{[7,30,90].map(x=><button key={x} className={x===n?"btn":"btn btn2"} onClick={()=>setN(x)}>{x} days</button>)}</div><p>{err}</p>
    {d?<><Chart label="Calories" data={daily(d[0],"calories",n)}/><Chart label="Protein (g)" data={daily(d[0],"protein",n)}/><Chart label="Water (ml)" data={daily(d[1],"ml",n)}/><Chart label="Training sets" data={daily(d[2],"sets",n)}/><Chart label="Weight (kg)" data={d[3].map(r=>({d:r.day.slice(5),v:Number(r.weight_kg)}))}/><Chart label="Food spending (RM)" data={daily([...d[0].map(r=>({day:r.day,v:r.cost})),...d[4].map(r=>({day:r.day,v:r.amount}))],"v",n)}/></>:<p>Loading…</p>}
    <div className="flex flex-wrap gap-2">{tables.slice(0,6).map(t=><button key={t} className="btn btn2" onClick={()=>csv(t)}>Export {t.replace("_"," ")}</button>)}</div></section>
}
export function Setup(){
  const [r,setR]=useState("");
  return <div className="glass max-w-xl p-6 space-y-3 mt-4"><h2>Database setup</h2><p>Copy this SQL into the Supabase SQL editor, run it, then check.</p><textarea readOnly className="field" rows={6} value={sql}/>
    <button className="btn btn2" onClick={()=>navigator.clipboard.writeText(sql)}>Copy SQL</button> <button className="btn" onClick={async()=>{const {data,error}=await getDb()!.rpc("rls_status");if(error){setR("Schema not found. Run the SQL, then log in and check again.");return}const bad=tables.filter(t=>!data.some((x:any)=>x.name===t&&x.rls));setR(bad.length?"Missing table or RLS: "+bad.join(", "):"All tables exist with RLS enabled.")}}>Check schema</button><p role="status">{r}</p></div>
}
