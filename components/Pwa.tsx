"use client";
import {useEffect,useState} from "react";
export default function Pwa(){
  const [prompt,setPrompt]=useState<any>(null);const [ios,setIos]=useState(false);const [off,setOff]=useState(false);const [hide,setHide]=useState(false);
  useEffect(()=>{const base=process.env.NEXT_PUBLIC_BASE||"";navigator.serviceWorker?.register(`${base}/sw.js`).catch(()=>{});
    const before=(e:Event)=>{e.preventDefault();setPrompt(e)},net=()=>setOff(!navigator.onLine),done=()=>setPrompt(null);
    addEventListener("beforeinstallprompt",before);addEventListener("appinstalled",done);addEventListener("online",net);addEventListener("offline",net);net();
    const standalone=matchMedia("(display-mode: standalone)").matches||(navigator as any).standalone;
    setIos(!standalone&&/iphone|ipad|ipod/i.test(navigator.userAgent));
    return()=>{removeEventListener("beforeinstallprompt",before);removeEventListener("appinstalled",done);removeEventListener("online",net);removeEventListener("offline",net)}},[]);
  if(off)return <div role="status" className="toast glass">You are offline. Records cannot load or save.</div>;
  if(hide||(!prompt&&!ios))return null;
  return <div className="toast glass"><span>{prompt?"Install MyKcal on this device":"To install: tap Share, then Add to Home Screen"}</span>
    {prompt&&<button className="btn" onClick={async()=>{await prompt.prompt();setPrompt(null)}}>Install</button>}<button className="act" aria-label="Dismiss" onClick={()=>setHide(true)}>✕</button></div>
}
