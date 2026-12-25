import {getDb} from "./db";
export const today=(back=0)=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kuala_Lumpur"}).format(Date.now()-back*864e5);
export const sum=(r:any[],k:string)=>Math.round(r.reduce((a,x)=>a+Number(x[k]||0),0)*10)/10;
export async function rows(table:string,from:string,to=from):Promise<any[]>{
  const {data,error}=await getDb()!.from(table).select("*").gte("day",from).lte("day",to).order("day").order("created_at").limit(1000);
  if(error)throw new Error(`${error.message}. Check Settings → Database connection.`);return data;
}
export async function ai(body:object):Promise<string>{
  const {data,error}=await getDb()!.functions.invoke("ai",{body});
  if(error){const j=await (error as any).context?.json?.().catch(()=>null);throw new Error(j?.error||"AI request failed. Check that the ai function is deployed.")}
  return data.text;
}
