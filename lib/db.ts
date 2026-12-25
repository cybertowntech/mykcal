// The one place the Supabase client is configured. The publishable key is public by design; RLS protects data.
import {createClient,SupabaseClient} from "@supabase/supabase-js";
import {z} from "zod";
const NAME="life_db";
export type Config={url:string;key:string};
function isSecret(k:string){
  if(k.startsWith("sb_secret_"))return true;
  try{return JSON.parse(atob(k.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).role==="service_role"}catch{return false}
}
export const schema=z.object({
  url:z.string().trim().url("Enter your project URL").startsWith("https://","URL must start with https://").transform(u=>new URL(u).origin),
  key:z.string().trim().min(20,"Enter your publishable or anon key").refine(k=>!isSecret(k),"That is a secret key. Never put it in a browser.")
});
const DEFAULT:Config={url:"https://gefbvdyxzerygiyvnobh.supabase.co",key:"sb_publishable_mqoU__WCFElpvQdabzR0jA_6jyTDjc5"};
export function readConfig():Config|null{
  if(typeof document==="undefined")return null;
  const m=document.cookie.match(new RegExp(`${NAME}=([^;]+)`));
  try{return m?schema.parse(JSON.parse(decodeURIComponent(m[1]))):DEFAULT}catch{return DEFAULT}
}
let client:SupabaseClient|null=null;
export function getDb(){const c=readConfig();if(!c)return null;return client??=createClient(c.url,c.key)}
function cookie(v:string,age:number){document.cookie=`${NAME}=${v};path=/;max-age=${age};SameSite=Strict${location.protocol==="https:"?";Secure":""}`}
export async function testConnection(c:Config){
  const r=await fetch(`${c.url}/auth/v1/settings`,{headers:{apikey:c.key}}).catch(()=>null);
  if(!r)throw new Error("Could not reach that URL. Check it and your network.");
  if(!r.ok)throw new Error(`Supabase rejected the key (HTTP ${r.status}).`);
}
export function saveConfig(c:Config){cookie(encodeURIComponent(JSON.stringify(c)),31536000);client=null}
export async function disconnect(){await getDb()?.auth.signOut({scope:"local"});cookie("",0);client=null}
