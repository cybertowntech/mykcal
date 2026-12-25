"use client";
import {useEffect,useState} from "react";
import {useForm} from "react-hook-form";
import {getDb} from "@/lib/db";
import Database from "@/components/Database";
type F={email:string;password:string};
export default function Login(){
  const [ready,setReady]=useState<boolean|null>(null);const [mode,setMode]=useState<"in"|"up"|"forgot">("in");const [note,setNote]=useState("");
  const {register,handleSubmit,formState:{isSubmitting,errors}}=useForm<F>();
  useEffect(()=>setReady(!!getDb()),[]);
  const submit=handleSubmit(async({email,password})=>{
    const a=getDb()!.auth;
    const r=mode==="forgot"?await a.resetPasswordForEmail(email,{redirectTo:`${location.origin}${process.env.NEXT_PUBLIC_BASE}/reset/`})
      :mode==="up"?await a.signUp({email,password,options:{emailRedirectTo:location.origin+process.env.NEXT_PUBLIC_BASE+"/"}})
      :await a.signInWithPassword({email,password});
    if(r.error)setNote(r.error.message);
    else if(mode==="in"||(mode==="up"&&"session" in r.data&&r.data.session))location.assign(process.env.NEXT_PUBLIC_BASE+"/");
    else setNote("Check your email for the link.");
  });
  if(ready===null)return <p className="p-8">Loading…</p>;
  const label={in:"Log in",up:"Sign up",forgot:"Send reset link"}[mode];
  return <main className="mx-auto max-w-xl p-4 py-12">{!ready?<Database/>:
    <form onSubmit={submit} className="glass p-6 space-y-4">
      <img src={(process.env.NEXT_PUBLIC_BASE||"")+"/logo.png"} alt="MyKcal" className="w-48 mx-auto"/><h1>{label}</h1>
      <label className="block">Email<input className="field" type="email" {...register("email",{required:true})}/></label>
      {mode!=="forgot"&&<label className="block">Password<input className="field" type="password" {...register("password",{required:true,minLength:8})}/></label>}
      {(errors.email||errors.password)&&<p>Enter your email and a password of 8 or more characters.</p>}
      <p role="status">{note}</p>
      <button className="btn w-full" disabled={isSubmitting}>{label}</button>
      <div className="flex gap-4 text-sm">{(["in","up","forgot"] as const).filter(m=>m!==mode).map(m=><button type="button" key={m} className="underline" onClick={()=>{setMode(m);setNote("")}}>{{in:"Log in",up:"Create account",forgot:"Forgot password"}[m]}</button>)}</div>
    </form>}</main>
}
