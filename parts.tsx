import { remove } from "./actions";
import { Submit } from "./ui";
export function Page({ title, pesan, children }: { title: string; pesan?: string; children: React.ReactNode }) {
  return <main className="mx-auto grid max-w-5xl gap-5 p-4 md:p-8"><h1 className="text-2xl font-semibold">{title}</h1>{pesan && <p role="status" className="panel">{pesan}</p>}{children}</main>;
}
export function Delete({ table, id }: { table: string; id: string }) {
  return <details><summary className="cursor-pointer text-red-600">Hapus</summary><form action={remove}><input type="hidden" name="table" value={table} /><input type="hidden" name="id" value={id} /><Submit>Ya, hapus</Submit></form></details>;
}
export function Bar({ value, max, warn }: { value: number; max: number; warn?: boolean }) {
  const pct = max ? (value / max) * 100 : 0;
  const color = warn && pct >= 100 ? "bg-red-600" : warn && pct >= 80 ? "bg-amber-500" : "bg-emerald-600";
  return <div><div className="h-2 rounded bg-neutral-200 dark:bg-neutral-700"><div className={`h-2 rounded ${color}`} style={{ width: `${Math.min(pct, 100)}%` }} /></div><p className="text-sm">{pct.toFixed(0)}%{warn && pct >= 100 ? ", batas tercapai atau terlampaui" : warn && pct >= 80 ? ", mendekati batas" : ""}</p></div>;
}
