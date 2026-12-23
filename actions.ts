"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/supabase";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const back = (path: string, msg: string): never => redirect(`${path}?pesan=${encodeURIComponent(msg)}`);

export async function auth(f: FormData) {
  const s = await db();
  const cred = { email: text(f, "email"), password: String(f.get("password")) };
  if (f.get("mode") === "daftar") {
    const origin = (await headers()).get("origin");
    const { data, error } = await s.auth.signUp({ ...cred, options: { emailRedirectTo: `${origin}/auth/callback` } });
    if (error) back("/login", "Pendaftaran gagal: " + error.message);
    if (!data.session) back("/login", "Cek email Anda untuk konfirmasi.");
  } else {
    const { error } = await s.auth.signInWithPassword(cred);
    if (error) back("/login", "Email atau kata sandi salah, atau email belum dikonfirmasi.");
  }
  redirect("/");
}
export async function logout() {
  await (await db()).auth.signOut();
  redirect("/login");
}
const money = (f: FormData, k: string, path: string) => {
  const n = Number(f.get(k));
  return n > 0 && n < 1e13 ? n : back(path, "Jumlah harus lebih dari 0.");
};
function done(path: string, error: unknown, msg = "Tersimpan."): never {
  if (error) back(path, "Gagal disimpan. Periksa isian Anda.");
  revalidatePath("/", "layout");
  return back(path, msg);
}
export async function saveTransaction(f: FormData) {
  const s = await db(), path = "/transaksi", id = text(f, "id");
  const { data: cat } = await s.from("categories").select("type").eq("id", text(f, "category_id")).single();
  if (!cat || !text(f, "description")) back(path, "Lengkapi data transaksi.");
  const row = {
    type: cat!.type, amount: money(f, "amount", path), category_id: text(f, "category_id"), account_id: text(f, "account_id"),
    description: text(f, "description"), date: text(f, "date"), payment_method: text(f, "payment_method"), notes: text(f, "notes") || null,
  };
  const { error } = id ? await s.from("transactions").update(row).eq("id", id).select("id").single() : await s.from("transactions").insert(row);
  done(path, error);
}
export async function remove(f: FormData) {
  const table = text(f, "table");
  const paths: Record<string, string> = { transactions: "/transaksi", budgets: "/anggaran", savings_goals: "/tabungan", account_transfers: "/transfer", categories: "/settings" };
  if (!paths[table]) redirect("/");
  const { error } = await (await db()).from(table).delete().eq("id", text(f, "id"));
  if (error) back(paths[table], "Tidak bisa dihapus, mungkin masih dipakai transaksi atau anggaran.");
  done(paths[table], null, "Terhapus.");
}
export async function addAccount(f: FormData) {
  const { error } = await (await db()).from("accounts").insert({ name: text(f, "name"), type: text(f, "type"), initial_balance: Number(f.get("initial_balance") || 0) });
  done("/transfer", error);
}
export async function saveBudget(f: FormData) {
  const month = text(f, "month"), path = "/anggaran";
  const { error } = await (await db()).from("budgets").upsert(
    { month: `${month}-01`, category_id: text(f, "category_id") || null, amount: money(f, "amount", path) },
    { onConflict: "user_id,category_id,month" });
  done(path, error);
}
export async function addGoal(f: FormData) {
  const { error } = await (await db()).from("savings_goals").insert({ name: text(f, "name"), target: money(f, "target", "/tabungan"), target_date: text(f, "target_date") || null });
  done("/tabungan", error);
}
export async function addContribution(f: FormData) {
  const { error } = await (await db()).from("savings_contributions").insert({ goal_id: text(f, "goal_id"), amount: money(f, "amount", "/tabungan"), date: text(f, "date") });
  done("/tabungan", error);
}
export async function addTransfer(f: FormData) {
  const from_id = text(f, "from_id"), to_id = text(f, "to_id");
  if (from_id === to_id) back("/transfer", "Rekening asal dan tujuan harus berbeda.");
  const { error } = await (await db()).from("account_transfers").insert({ from_id, to_id, amount: money(f, "amount", "/transfer"), date: text(f, "date") });
  done("/transfer", error);
}
export async function saveProfile(f: FormData) {
  const s = await db(), name = text(f, "full_name").slice(0, 100);
  const { data: { user } } = await s.auth.getUser();
  if (!user || !name) back("/settings", "Nama wajib diisi.");
  const { error } = await s.from("profiles").update({ full_name: name }).eq("id", user!.id);
  done("/settings", error);
}
export async function savePassword(f: FormData) {
  const password = String(f.get("password") ?? "");
  if (password.length < 8) back("/settings", "Kata sandi minimal 8 karakter.");
  const { error } = await (await db()).auth.updateUser({ password });
  back("/settings", error ? "Kata sandi gagal diganti: " + error.message : "Kata sandi diganti.");
}
export async function forgot(f: FormData) {
  const origin = (await headers()).get("origin");
  await (await db()).auth.resetPasswordForEmail(text(f, "email"), { redirectTo: `${origin}/auth/callback?next=/settings` });
  back("/lupa", "Jika email terdaftar, tautan reset sudah dikirim.");
}
export async function saveCategory(f: FormData) {
  const s = await db(), id = text(f, "id");
  const row = { name: text(f, "name").slice(0, 50), color: text(f, "color") };
  if (!row.name) back("/settings", "Nama kategori wajib diisi.");
  const { error } = id ? await s.from("categories").update(row).eq("id", id).select("id").single() : await s.from("categories").insert({ ...row, type: text(f, "type") });
  done("/settings", error);
}
