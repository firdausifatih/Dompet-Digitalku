"use client";
export default function Err({ reset }: { reset: () => void }) {
  return <div className="p-8 text-center"><p className="mb-3">Data gagal dimuat.</p><button onClick={reset}>Coba lagi</button></div>;
}
