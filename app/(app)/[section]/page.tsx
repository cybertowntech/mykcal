import Section from "@/components/Section";
import {sections} from "@/lib/sections";
export const dynamicParams=false;
export function generateStaticParams(){return sections.filter(s=>s[0]).map(s=>({section:s[0]}))}
export default async function Page({params}:{params:Promise<{section:string}>}){return <Section slug={(await params).section}/>}
