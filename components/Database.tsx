"use client";
import {useEffect,useState} from "react";
import {useForm} from "react-hook-form";
import {Config,schema,readConfig,testConnection,saveConfig,disconnect} from "@/lib/db";
export default function Database(){
  const {register,handleSubmit,reset,formState:{errors,isSubmitting}}=useForm<Config>({defaultValues:{url:"",key:""}});
  const [status,setStatus]=useState("Disconnected");const [note,setNote]=useState("");
  useEffect(()=>{const c=readConfig();if(c){reset(c);testConnection(c).then(()=>setStatus("Connected"),e=>{setStatus("Connection error");setNote(e.message)})}},[reset]);
  const run=(save:boolean)=>handleSubmit(async v=>{
    const p=schema.safeParse(v);
    if(!p.success){setNote(p.error.issues[0].message);return}
    try{await testConnection(p.data);
      if(save){saveConfig(p.data);location.assign(process.env.NEXT_PUBLIC_BASE+"/login/")}else setNote("Connection works. Nothing saved yet.")
    }catch(e){setStatus("Connection error");setNote((e as Error).message)}
  })();
  return <section className="glass max-w-xl p-6 space-y-4">
    <h1>Database connection</h1>
    <p role="status"><b>{status}</b> {note}</p>
    <label className="block">Supabase project URL<input className="field" {...register("url",{required:true})}/></label>
    <label className="block">Publishable or anon key<input className="field" type="password" autoComplete="off" {...register("key",{required:true})}/></label>
    {(errors.url||errors.key)&&<p className="text-(--danger)">Fill in both fields.</p>}
    <div className="flex flex-wrap gap-2">
      <button className="btn btn2" disabled={isSubmitting} onClick={()=>run(false)}>Test connection</button>
      <button className="btn" disabled={isSubmitting} onClick={()=>run(true)}>Save and connect</button>
      {status!=="Disconnected"&&<button className="btn btn2" onClick={async()=>{if(confirm("Disconnect this browser from the database?")){await disconnect();location.assign(process.env.NEXT_PUBLIC_BASE+"/login/")}}}>Disconnect</button>}
    </div>
    <p className="text-sm text-(--muted)">Saved in a cookie on this browser only. The key is public by design, so your tables must have Row Level Security. A successful test checks the URL and key, not your tables.</p>
  </section>
}
