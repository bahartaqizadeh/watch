"use client";
import { useEffect, useState } from "react";
export default function Count({ to }: { to: number }) {
  const [v, set] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return set(to);
    let id = 0; const start = performance.now();
    const step = (t: number) => { const k = Math.max(0, Math.min(1, (t - start) / 1100)); set(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [to]);
  return <>{v.toLocaleString("fa-IR")}</>;
}
