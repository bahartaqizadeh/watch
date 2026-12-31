"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import s from "./account.module.css";

// نمایشی: احراز هویت واقعی باید سمت سرور انجام شود. رمز عبور ذخیره نمی‌شود.
type User = { name: string; phone: string };
export default function Account() {
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [saved, setSaved] = useState(false);
  const { count, openCart } = useCart();
  useEffect(() => { try { const u = JSON.parse(localStorage.getItem("aurum-demo-user") || "null"); if (u?.phone) setUser(u); } catch {} }, []);
  const save = (u: User | null) => { setUser(u); try { u ? localStorage.setItem("aurum-demo-user", JSON.stringify(u)) : localStorage.removeItem("aurum-demo-user"); } catch {} };
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    save({ name: String(f.get("name") || user?.name || "کاربر AURUM"), phone: String(f.get("phone")) });
    setSaved(!!user);
  };
  const field = (label: string, name: string, props: React.InputHTMLAttributes<HTMLInputElement>) => <label>{label}<input name={name} required {...props} /></label>;
  const phone = field("شمارهٔ موبایل", "phone", { type: "tel", dir: "ltr", pattern: "09[0-9]{9}", title: "مثال: 09123456789", defaultValue: user?.phone });
  return (
    <main className={s.page}>
      <div className={s.art}><img src="/images/aurum-watch-hero.png" alt="" /><p>AURUM</p></div>
      {!user ? (
        <form key={mode} className={s.card} onSubmit={submit}>
          <h1>{mode === "in" ? "ورود به حساب" : "ساخت حساب"}</h1>
          <div className={s.tabs}>{(["in", "up"] as const).map((m) => <button type="button" key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{m === "in" ? "ورود" : "ثبت‌نام"}</button>)}</div>
          {mode === "up" && field("نام و نام خانوادگی", "name", { minLength: 3, autoComplete: "name" })}
          {phone}
          {field("رمز عبور (حداقل ۸ نویسه)", "password", { type: "password", minLength: 8, autoComplete: mode === "in" ? "current-password" : "new-password" })}
          <button className={s.cta}>{mode === "in" ? "ورود" : "ثبت‌نام"}</button>
          <small>نسخهٔ نمایشی؛ رمز بررسی یا ذخیره نمی‌شود.</small>
        </form>
      ) : (
        <form className={s.card} onSubmit={submit}>
          <h1>{user.name}</h1>
          <button type="button" className={s.row} onClick={openCart}>سبد خرید من<b>{count.toLocaleString("fa-IR")} کالا</b></button>
          <Link className={s.row} href="/products">مشاهدهٔ ساعت‌ها</Link>
          {field("نام و نام خانوادگی", "name", { defaultValue: user.name, onChange: () => setSaved(false) })}
          {phone}
          <button className={s.cta}>{saved ? "ذخیره شد ✓" : "ذخیرهٔ تغییرات"}</button>
          <button type="button" className={s.row} onClick={() => save(null)}>خروج از حساب</button>
        </form>
      )}
    </main>
  );
}
