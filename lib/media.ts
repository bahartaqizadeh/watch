// اسلات‌های عکس. هر اسلات یک کلید پایدار دارد؛ پنل ادمین (آینده) بر اساس همین کلید عکس را در کالکشن `media`
// ذخیره می‌کند (docs/DATABASE.md). تا آن زمان می‌توانید `src` را اینجا یا در `product.gallery` بدهید.
export type MediaSlot = { key: string; src?: string; alt: string; ratio: string };

const slot = (key: string, alt: string, ratio = "4/5", src?: string): MediaSlot => ({ key, alt, ratio, src });
const sample = (name: string) => `/images/products/${name}.webp`;
const LOOKBOOK = ["noir-black", "havane-cognac", "acier", "celeste", "noir-cognac", "havane-forest", "noir-forest", "havane-black"];

export const media = {
  storyWorkshop: slot("home.story.workshop", "ساعت AURUM", "16/10", sample("acier")),
  lookbook: Array.from({ length: 8 }, (_, i) => slot(`home.lookbook.${i + 1}`, `گالری ${i + 1}`, "4/5", sample(LOOKBOOK[i]))),
  productCard: (id: string, name = id): MediaSlot => slot(`product.${id}.card`, name),
  product: (id: string): MediaSlot[] =>
    Array.from({ length: 6 }, (_, i) => slot(`product.${id}.gallery.${i + 1}`, `${id} ${i + 1}`)),
};
