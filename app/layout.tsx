import "./globals.css";
export const metadata={title:"LIFE"};
export default function Root({children}:{children:React.ReactNode}){
return <html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600&family=Noto+Sans+SC&display=swap"/></head><body>{children}</body></html>}
