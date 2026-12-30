import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getProduct, paymentOptions, shippingOptions, strapsFor } from "@/lib/content";
import { provinces } from "@/lib/provinces";

const bad = () => NextResponse.json({ error: "invalid order" }, { status: 400 });
const text = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const c = body?.customer;
  if (!c || !Array.isArray(body.lines) || !body.lines.length || body.lines.length > 50) return bad();

  const customer = {
    name: text(c.name, 100), phone: text(c.phone, 11), province: text(c.province, 50),
    city: text(c.city, 60), postal: text(c.postal, 10), address: text(c.address), note: text(c.note),
  };
  if (customer.name.length < 3 || !/^09\d{9}$/.test(customer.phone) || !provinces.includes(customer.province) ||
      customer.city.length < 2 || !/^\d{10}$/.test(customer.postal) || customer.address.length < 10) return bad();

  const ship = shippingOptions.find((o) => o.id === body.shipping);
  const pay = paymentOptions.find((o) => o.id === body.payment);
  if (!ship || !pay) return bad();

  // قیمت همیشه در سرور محاسبه می‌شود و به عدد ارسالی مرورگر اعتماد نمی‌کنیم
  const items = [];
  for (const l of body.lines) {
    const p = getProduct(text(l?.productId, 50));
    const st = p && strapsFor(p).find((s) => s.id === l.strapId);
    const qty = Number(l?.qty);
    if (!p || !st || !Number.isInteger(qty) || qty < 1 || qty > 5) return bad();
    items.push({ productId: p.id, name: p.name, strapId: st.id, qty, unitPrice: p.price + st.delta });
  }
  const total = items.reduce((a, i) => a + i.unitPrice * i.qty, 0) + ship.price;
  const id = `AU-${randomBytes(4).toString("hex").toUpperCase()}`;

  try {
    const db = await getDb();
    await db.collection("orders").insertOne({
      orderId: id, customer, items, shipping: ship.id, payment: pay.id, total,
      status: "pending", createdAt: new Date(),
    });
  } catch (e) {
    console.error("order save failed", e);
    return NextResponse.json({ error: "database error" }, { status: 500 });
  }
  return NextResponse.json({ id, total });
}
