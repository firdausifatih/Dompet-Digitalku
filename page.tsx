import Link from "next/link";
import { db } from "@/lib/supabase";
import { isMonth, rp, sum, today } from "@/lib/util";
import { logout } from "./actions";
import { Bar, Page } from "./parts";

export default async function Home({ searchParams }: { searchParams: Promise<{ bulan?: string }> }) {
  const q = await searchParams;
  const month = isMonth(q.bulan) ? q.bulan! : today().slice(0, 7);
  const s = await db();
  const [totals, cats, accs, recent] = await Promise.all([
    s.from("monthly_totals").select("*").eq("month", `${month}-01`),
    s.from("categories").select("id,name"),
    s.from("account_balances").select("balance"),
    s.from("transactions").select("id,description,date,type,amount").order("date", { ascending: false }).order("created_at", { ascending: false }).limit(5),
  ]);
  if (totals.error || cats.error || accs.error || recent.error) throw new Error("load");
  const of = (t: string) => sum(totals.data.filter((r) => r.type === t).map((r) => r.total));
  const income = of("income"), expense = of("expense"), net = sum([income, -expense]);
  return (
    <Page title="Ringkasan">
      <form className="flex gap-2"><input type="month" name="bulan" defaultValue={month} aria-label="Bulan" className="max-w-52" /><button>Tampilkan</button></form>
      <section className="rounded-3xl bg-emerald-950 p-6 text-white md:p-8">
        <p>Saldo tercatat saat ini</p>
        <p className="text-4xl font-semibold tabular-nums md:text-5xl">{rp(sum(accs.data.map((a) => a.balance)))}</p>
        <dl className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[["Pemasukan", rp(income)], ["Pengeluaran", rp(expense)], ["Arus kas bersih", rp(net)], ["Rasio tabungan", income ? `${((net / income) * 100).toFixed(1)}%` : "-"]].map(([k, v]) => (
            <div key={k}><dt className="text-emerald-200">{k}</dt><dd className="break-words text-lg tabular-nums">{v}</dd></div>))}
        </dl>
      </section>
      <div className="grid gap-5 md:grid-cols-2">
        <section className="panel grid content-start gap-3"><h2 className="font-semibold">Pengeluaran per kategori</h2>
          {!expense && <p>Belum ada pengeluaran bulan ini.</p>}
          {totals.data.filter((r) => r.type === "expense").sort((a, b) => b.total - a.total).map((r) => (
            <div key={r.category_id}><p className="flex justify-between"><span>{cats.data.find((c) => c.id === r.category_id)?.name}</span><span>{rp(Number(r.total))}</span></p><Bar value={Number(r.total)} max={expense} /></div>))}
        </section>
        <section className="panel grid content-start gap-2"><h2 className="font-semibold">Transaksi terbaru</h2>
          {recent.data.map((t) => <p key={t.id} className="flex justify-between gap-2"><span>{t.description}</span><span className="tabular-nums">{t.type === "income" ? "+" : "−"}{rp(Number(t.amount))}</span></p>)}
          <Link href="/transaksi" className="underline">Kelola transaksi</Link>
        </section>
      </div>
      <form action={logout}><button>Keluar</button></form>
    </Page>
  );
}
