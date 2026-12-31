// یک بار اجرا کنید:  node apply-photos.mjs
import fs from "node:fs";
const files = {};
const read = (f) => (files[f] ??= fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n"));
const missing = [];
const rep = (f, a, b) => { if (!read(f).includes(a)) missing.push(`${f}: ${a}`); files[f] = read(f).split(a).join(b); };

const C = "lib/content.ts";
if (read(C).includes("productPhotoFor")) { console.log("قبلاً اعمال شده."); process.exit(0); }
files[C] += `
// عکس‌های واقعی؛ کلید هر عکس شناسهٔ بند است
const leather = ["black", "cognac", "forest"];
const variants = (id: string, ids: string[]) => Object.fromEntries(ids.map((s) => [s, \`/products/\${id}-\${s}.jpg\`]));
const photos: Record<string, Record<string, string>> = {
  noir: variants("noir", leather),
  havane: variants("havane", ["cognac", "black", "forest"]),
  onyx: { steel: "/products/onyx.jpg" },
  acier: { steel: "/products/acier.jpg" },
};
straps.push({ id: "steel", name: "دستبند استیل", kind: "metal", color: "#aeb4bd", swatch: "#aeb4bd", delta: 0 });
for (const p of catalog) if (photos[p.id]) { p.gallery = Object.values(photos[p.id]); p.image = p.gallery[0]; }
export const strapsFor = (id: string) => straps.filter((s) => (photos[id] ? s.id in photos[id] : s.id !== "steel"));
export const productPhotoFor = (p: Product, strapId: string) => photos[p.id]?.[strapId] ?? p.image ?? "/images/aurum-watch-hero.png";
export const hasPhoto = (id: string) => id in photos;
`;

const imp = (f, names) => rep(f, 'from "@/lib/content";', `from "@/lib/content";\nimport { ${names} } from "@/lib/content";`);
const V = "components/product/ProductView.tsx";
imp(V, "strapsFor, productPhotoFor, hasPhoto");
rep(V, "useState(straps[0].id)", "useState(strapsFor(product.id)[0].id)");
rep(V, "className={s.watchPhoto} src={product.image || \"/images/aurum-watch-hero.png\"}", "className={hasPhoto(product.id) ? s.realPhoto : s.watchPhoto} src={productPhotoFor(product, strap.id)}");
rep(V, "<StrapPicker value={strap}", "<StrapPicker options={strapsFor(product.id)} value={strap}");

const P = "components/product/StrapPicker.tsx";
rep(P, "onChange: (id: string) => void };", "onChange: (id: string) => void; options: Strap[] };");
rep(P, "{ value, onChange }: Props", "{ value, onChange, options }: Props");
rep(P, "straps.findIndex", "options.findIndex");
rep(P, "straps[(i + dir + straps.length) % straps.length]", "options[(i + dir + options.length) % options.length]");
rep(P, "{straps.map(", "{options.map(");

for (const f of ["components/catalog/CatalogCard.tsx", "components/sections/Bestsellers/ProductCard.tsx"]) {
  imp(f, "strapsFor");
  rep(f, "strapId: straps[0].id", "strapId: strapsFor(item.id)[0].id");
}
const D = "components/cart/CartDrawer.tsx";
imp(D, "productPhotoFor");
rep(D, "src={p.image || \"/images/aurum-watch-hero.png\"}", "src={productPhotoFor(p, st.id)}");
const O = "components/checkout/OrderSummary.tsx";
imp(O, "productPhotoFor, hasPhoto");
rep(O, "<Watch live={false}", "{hasPhoto(p.id) ? <img src={productPhotoFor(p, st.id)} alt=\"\" style={{ width: \"100%\", height: \"100%\", objectFit: \"cover\" }} /> : <Watch live={false}");
rep(O, "strapId={st.id} />", "strapId={st.id} />}");

const S = "components/product/ProductView.module.css";
files[S] = read(S) + "\n.realPhoto{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 24px 32px rgba(0,0,0,.5));mask-image:radial-gradient(ellipse closest-side,#000 80%,transparent);-webkit-mask-image:radial-gradient(ellipse closest-side,#000 80%,transparent)}\n";

if (missing.length) { console.log("چیزی تغییر نکرد. این بخش‌ها پیدا نشدند:\n" + missing.join("\n")); process.exit(1); }
for (const [f, t] of Object.entries(files)) fs.writeFileSync(f, t);
console.log("انجام شد.");
