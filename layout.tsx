import "./globals.css";
import { Nav } from "./ui";
export const metadata = { title: "Dompet — Keuangan Pribadi" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="id" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: `let t;try{t=localStorage.getItem("theme")}catch(e){}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")` }} /></head><body><Nav />{children}</body></html>;
}
