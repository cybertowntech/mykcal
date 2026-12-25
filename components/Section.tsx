"use client";
import {useState} from "react";
import WorkoutAI from "./WorkoutAI";
import Link from "next/link";
import {getDb} from "@/lib/db";
import Records,{forms} from "./Records";
import Dashboard from "./Dashboard";
import {Nutrition,Assistant,Analytics} from "./Tools";
import {sections} from "@/lib/sections";
const bots:Record<string,[string,string]>={scanner:["scan","Describe the meal, or add a photo"],meals:["meal","Budget in RM, ingredients, cooking time, preferences"],coach:["coach","Experience, equipment, days per week, recovery"]};
export default function Section({slug}:{slug:string}){
  const title=sections.find(x=>x[0]===slug)?.[1];
  const [version,setVersion]=useState(0);
  if(title===undefined)return <p>Page not found.</p>;
  if(!slug)return <Dashboard/>;
  if(slug==="workout")return <div className="space-y-4"><WorkoutAI onSaved={()=>setVersion(version+1)}/><Records key={version} slug={slug} title={title}/></div>;
  if(forms[slug])return <Records key={slug} slug={slug} title={title}/>;
  if(bots[slug])return <div key={slug} className="space-y-4"><Assistant mode={bots[slug][0]} title={title} hint={bots[slug][1]}/>{slug==="coach"&&<Assistant mode="chat" title="Ask about your records" hint="How was my week?"/>}</div>;
  if(slug==="nutrition")return <Nutrition/>;
  if(slug==="analytics")return <Analytics/>;
  return <section className="glass p-6 space-y-3"><h1>{title}</h1><Link className="btn inline-block" href="/settings/database">Database connection</Link> <button className="btn btn2" onClick={async()=>{await getDb()?.auth.signOut();location.assign(process.env.NEXT_PUBLIC_BASE+"/login/")}}>Log out</button></section>
}
