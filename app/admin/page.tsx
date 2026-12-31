"use client";
import { useState } from "react";
import Link from "next/link";
import CountUp from "./Count";
import { catalog } from "@/lib/content";
import s from "./admin.module.css";

// داده‌های نمایشی؛ بعداً از API خوانده شوند
const kpis = [["فروش امروز", 425000000, 23], ["سفارش‌های جدید", 248, 7], ["درآمد ماه", 1245000000, 18], ["محصولات فعال", 1248, 12]] as const;
const orders = [[1048, "علی محمدی", 24500000, "پرداخت‌شده", "#5fd09a"], [1047, "سارا احمدی", 18800000, "در انتظار", "#f0ae62"], [1046, "امیر حسینی", 32000000, "ارسال‌شده", "#7fb2f5"]] as const;
const ranges = { "۷ روز": [.6, .94, 1.07, .92, 1.22, 1.13, 1.29], "۳۰ روز": [.8, .7, 1, 1.15, 1.05, 1.3, 1.4], "۱ سال": [.4, .55, .8, .75, 1, 1.2, 1.45] };
const donut = [["در انتظار", 24, "#e09a5a"], ["پرداخت‌شده", 42, "#4fae84"], ["ارسال‌شده", 20, "#5b93d6"], ["تکمیل‌شده", 14, "#8b7bd0"]] as const;
const tabs = ["نمای کلی", "سفارش‌ها", "محصولات"];
const fa = (n: number) => n.toLocaleString("fa-IR");

export default function Admin() {
  const [tab, setTab] = useState(tabs[0]);
  const [range, setRange] = useState<keyof typeof ranges>("۷ روز");
  const pts = ranges[range].map((v, i) => [20 + i * 93, 200 - v * 125]);
  const line = pts.map(([x, y], i) => (i ? `C${x - 46} ${pts[i - 1][1]} ${x - 46} ${y} ${x} ${y}` : `M${x} ${y}`)).join("");
  let off = 0;
  const ordersCard = (
    <section className={`${s.card} ${s.wide}`}><h2>آخرین سفارش‌ها</h2><div className={s.scroll}><table>
      <thead><tr><th>شماره</th><th>مشتری</th><th>مبلغ</th><th>وضعیت</th></tr></thead>
      <tbody>{orders.map(([id, n, a, st, c]) => <tr key={id}><td>#{id}</td><td>{n}</td><td>{fa(a)}</td><td><span style={{ color: c }}>● {st}</span></td></tr>)}</tbody>
    </table></div></section>
  );
  return (
    <div className={s.root} data-lenis-prevent>
      <aside className={s.side}>
        <b className={s.logo}>AURUM</b>
        <nav>{tabs.map((t) => <button key={t} aria-current={t === tab} onClick={() => setTab(t)}>{t}</button>)}
          <Link href="/">مشاهده فروشگاه</Link></nav>
      </aside>
      <main className={s.main}>
        <header><h1>{tab}</h1><small>داده‌ها نمایشی هستند</small></header>
        <div key={tab} className={s.grid}>
          {tab === tabs[0] && <>
            {kpis.map(([l, v, d]) => <section key={l} className={`${s.card} ${s.kpi}`}><span>{l}</span><strong><CountUp to={v} /></strong><em>↑ {fa(d)}٪</em></section>)}
            <section className={`${s.card} ${s.chart}`}><h2>روند فروش</h2>
              <div className={s.ranges}>{(Object.keys(ranges) as (keyof typeof ranges)[]).map((r) => <button key={r} aria-pressed={r === range} onClick={() => setRange(r)}>{r}</button>)}</div>
              <svg viewBox="0 0 600 210" role="img" aria-label="نمودار روند فروش" direction="ltr">
                <path key={"a" + range} className={s.area} d={`${line}V200H20Z`} />
                <path key={range} className={s.line} d={line} pathLength={1} />
                {pts.map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" />)}
              </svg></section>
            <section className={`${s.card} ${s.donut}`}><h2>وضعیت سفارش‌ها</h2>
              <svg viewBox="0 0 42 42" aria-hidden>{donut.map(([l, v, c]) => { const o = off; off += v; return <circle key={l} cx="21" cy="21" r="15.9" stroke={c} strokeDasharray={`${v} ${100 - v}`} strokeDashoffset={25 - o} />; })}</svg>
              <ul>{donut.map(([l, v, c]) => <li key={l}><i style={{ background: c }} />{l}<b>{fa(v)}٪</b></li>)}</ul></section>
            {ordersCard}
            <section className={`${s.card} ${s.low}`}><h2>موجودی کم</h2>{[["ivoire", 5], ["bleu", 8]].map(([id, n]) => <p key={id}><img src={catalog.find((p) => p.id === id)?.image} alt="" />{catalog.find((p) => p.id === id)?.name}<b>{fa(+n)} عدد</b></p>)}</section>
          </>}
          {tab === tabs[1] && ordersCard}
          {tab !== tabs[1] && <section className={`${s.card} ${s.full}`}><h2>{tab === tabs[0] ? "محصولات پرفروش" : "همهٔ محصولات"}</h2>
            <div className={s.products}>{catalog.slice(0, tab === tabs[0] ? 4 : 16).map((p) => <Link key={p.id} href={`/products/${p.id}`}><img src={p.image} alt="" /><b>{p.name}</b><small>{fa(p.price)} تومان</small></Link>)}</div></section>}
        </div>
      </main>
    </div>
  );
}
