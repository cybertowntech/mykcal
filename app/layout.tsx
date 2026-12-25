import "./globals.css";
import Pwa from "@/components/Pwa";
const base=process.env.NEXT_PUBLIC_BASE||"";
export const metadata={title:"MyKcal",description:"Food, fitness and budget tracker",manifest:`${base}/manifest.webmanifest`,icons:{icon:`${base}/favicon.png`,apple:`${base}/apple-touch-icon.png`},appleWebApp:{capable:true,title:"MyKcal",statusBarStyle:"default" as const}};
export const viewport={width:"device-width",initialScale:1,viewportFit:"cover" as const,themeColor:"#eef0f7"};
export default function Root({children}:{children:React.ReactNode}){
return <html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap"/></head><body>{children}<Pwa/></body></html>}
