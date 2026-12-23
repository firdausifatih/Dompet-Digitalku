export const rp = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n);
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
export const isMonth = (s = "") => /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(s);
export const sum = (list: unknown[]) => list.reduce<number>((a, n) => a + Math.round(Number(n) * 100), 0) / 100;
