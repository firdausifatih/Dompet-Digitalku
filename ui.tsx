"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFormStatus } from "react-dom";
export function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="disabled:opacity-50">{pending ? "Menyimpan…" : children}</button>;
}
export function Nav() {
  const path = usePathname();
  if (path === "/login" || path === "/lupa") return null;
  return (
    <nav className="sticky top-0 z-10 flex gap-1 overflow-x-auto border-b border-neutral-200 bg-white p-2 md:fixed md:inset-y-0 md:left-0 md:w-52 md:flex-col md:border-r md:p-4 dark:border-neutral-800 dark:bg-neutral-900">
      {[["/", "Ringkasan"], ["/transaksi", "Transaksi"], ["/anggaran", "Anggaran"], ["/tabungan", "Tabungan"], ["/transfer", "Transfer"], ["/laporan", "Laporan"], ["/settings", "Pengaturan"]].map(([href, label]) => (
        <Link key={href} href={href} className={`whitespace-nowrap rounded-lg px-3 py-2 ${path === href ? "bg-emerald-900 text-white" : ""}`}>{label}</Link>
      ))}
    </nav>
  );
}
export function Theme() {
  const toggle = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
  };
  return <button type="button" onClick={toggle}>Ganti mode terang/gelap</button>;
}
export function Print() {
  return <button type="button" onClick={() => window.print()}>Simpan sebagai PDF</button>;
}
