"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {getDb} from "@/lib/db";
export default function Settings(){
  const [email,setEmail]=useState("");const [owner,setOwner]=useState(false);const [s,setS]=useState<any>(null);const [stats,setStats]=useState<any>(null);const [pw,setPw]=useState("");const [note,setNote]=useState("");
  useEffect(()=>{const db=getDb()!;db.auth.getUser().then(({data})=>setEmail(data.user?.email||""));
    db.rpc("is_owner").then(({data})=>{if(!data)return;setOwner(true);db.from("app_settings").select("*").single().then(({data})=>setS(data));db.rpc("owner_stats").then(({data})=>setStats(data))})},[]);
  const say=(e:{message:string}|null,ok:string)=>setNote(e?e.message:ok);
  return <section className="space-y-4"><h1>Settings</h1><p role="status">{note}</p>
    <div className="glass p-5 space-y-3"><h2>Account</h2><p>{email}</p>
      <label>New password<input type="password" className="field" value={pw} onChange={e=>setPw(e.target.value)}/></label>
      <div className="flex flex-wrap gap-2"><button className="btn" disabled={pw.length<8} onClick={async()=>{const {error}=await getDb()!.auth.updateUser({password:pw});say(error,"Password changed");setPw("")}}>Change password</button>
      <Link className="btn btn2" href="/nutrition">Daily targets</Link><Link className="btn btn2" href="/analytics">Export my data</Link>
      <button className="btn btn2" onClick={async()=>{await getDb()!.auth.signOut();location.assign((process.env.NEXT_PUBLIC_BASE||"")+"/login/")}}>Log out</button></div></div>
    {owner&&s&&<div className="glass p-5 space-y-3"><h2>Owner controls</h2>
      <div className="stats"><div><small>Registered users</small><b className="num block text-xl">{stats?.users??"–"}</b></div><div><small>AI requests today</small><b className="num block text-xl">{stats?.ai_today??"–"}</b></div></div>
      <label><input type="checkbox" checked={s.ai_enabled} onChange={e=>setS({...s,ai_enabled:e.target.checked})}/> AI features enabled</label>
      <div className="grid sm:grid-cols-2 gap-3">{[["user_daily","AI requests per user per day"],["total_daily","AI requests for everyone per day"]].map(([k,l])=><label key={k}>{l}<input type="number" min="0" className="field" value={s[k]} onChange={e=>setS({...s,[k]:e.target.value})}/></label>)}</div>
      <label>Announcement shown to all users<input className="field" maxLength={200} value={s.announcement} onChange={e=>setS({...s,announcement:e.target.value})}/></label>
      <div className="flex flex-wrap gap-2"><button className="btn" onClick={async()=>{const {id,...v}=s;const {error}=await getDb()!.from("app_settings").update(v).eq("id",1);say(error,"Settings saved")}}>Save settings</button><Link className="btn btn2" href="/settings/database">Database connection</Link></div></div>}
    <p className="text-sm text-(--muted)">MyKcal version 3</p></section>
}
