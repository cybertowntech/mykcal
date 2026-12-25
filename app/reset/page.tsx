"use client";
import {useState} from "react";
import {getDb} from "@/lib/db";
export default function Reset(){
  const [p,setP]=useState("");const [note,setNote]=useState("");
  return <main className="mx-auto max-w-xl p-4 py-12"><form className="glass p-6 space-y-4" onSubmit={async e=>{e.preventDefault();const r=await getDb()?.auth.updateUser({password:p});if(!r)setNote("Connect your database in this browser first.");else if(r.error)setNote(r.error.message);else location.assign(process.env.NEXT_PUBLIC_BASE+"/")}}>
    <h1>Set a new password</h1>
    <label className="block">New password<input className="field" type="password" minLength={8} required value={p} onChange={e=>setP(e.target.value)}/></label>
    <p role="status">{note}</p><button className="btn">Save password</button></form></main>
}
