import { prisma } from "@/lib/prisma";
import { artworkPrice } from "@/lib/pricing";

// Server-side pricing for checkout. The browser only tells us WHAT is in the
// basket (id, kind, quantity); every price and title is looked up here from
// the database, so a shopper can't change what they pay.

export type ItemKind = "artwork" | "product" | "book";

export interface IncomingItem {
  id?: unknown;
  kind?: unknown;
  quantity?: unknown;
  price?: unknown; // what the shopper's basket showed — only used to detect changes
}

export interface PricedItem {
  id: string;
  kind: ItemKind;
  title: string;
  price: number;
  quantity: number;
}

export interface PricingProblem {
  id: string;
  kind: string;
  message: string;
}

const MAX_QTY = 20;
const UNAVAILABLE_BADGES = ["sold", "nfs", "unavailable"];

// Cart ids carry a variant after "::" — "<artworkId>::framed",
// "<productId>::<size>". "<artworkId>-framed" is accepted too (older carts).
function splitId(raw: string): { baseId: string; variant: string | null } {
  const i = raw.indexOf("::");
  if (i !== -1) return { baseId: raw.slice(0, i), variant: raw.slice(i + 2) || null };
  if (raw.endsWith("-framed")) return { baseId: raw.slice(0, -"-framed".length), variant: "framed" };
  return { baseId: raw, variant: null };
}

function toQty(v: unknown): number {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, MAX_QTY);
}

export async function priceCart(incoming: IncomingItem[]): Promise<{
  items: PricedItem[];
  subtotal: number;
  problems: PricingProblem[];
  priceChanged: boolean;
}> {
  const items: PricedItem[] = [];
  const problems: PricingProblem[] = [];
  let priceChanged = false;

  for (const raw of incoming.slice(0, 50)) {
    const id = typeof raw.id === "string" ? raw.id.trim() : "";
    const kind = raw.kind;
    if (!id || (kind !== "artwork" && kind !== "product" && kind !== "book")) {
      problems.push({ id, kind: String(kind), message: "An item in your basket is not recognised." });
      continue;
    }
    const { baseId, variant } = splitId(id);
    let priced: PricedItem | null = null;

    if (kind === "artwork") {
      const a = await prisma.artwork.findFirst({ where: { OR: [{ id: baseId }, { slug: baseId }] } });
      if (!a) {
        problems.push({ id, kind, message: "A painting in your basket is no longer listed." });
        continue;
      }
      if (a.badge && UNAVAILABLE_BADGES.includes(a.badge)) {
        problems.push({ id, kind, message: `"${a.title}" is no longer available.` });
        continue;
      }
      let price: number;
      let title = a.title;
      if (variant === "framed") {
        price = a.framedPrice ?? 0;
        title = `${a.title} (Framed)`;
      } else {
        price = artworkPrice(a);
        if (!(a.price > 0) && price > 0) title = `${a.title} (Framed)`;
      }
      if (!(price > 0)) {
        problems.push({ id, kind, message: `"${a.title}" has no online price — please contact us to buy it.` });
        continue;
      }
      // Each painting is an original: only one can be bought.
      priced = { id, kind, title, price, quantity: 1 };
    } else if (kind === "product") {
      const p = await prisma.product.findFirst({ where: { OR: [{ id: baseId }, { slug: baseId }] } });
      if (!p) {
        problems.push({ id, kind, message: "An item in your basket is no longer listed." });
        continue;
      }
      if (!p.inStock || p.badge === "sold") {
        problems.push({ id, kind, message: `"${p.title}" is out of stock.` });
        continue;
      }
      if (!(p.price > 0)) {
        problems.push({ id, kind, message: `"${p.title}" has no online price — please contact us to buy it.` });
        continue;
      }
      const sizes = (p.sizes || "").split(",").map((s) => s.trim()).filter(Boolean);
      let title = p.title;
      if (variant) {
        if (sizes.length && !sizes.includes(variant)) {
          problems.push({ id, kind, message: `Size "${variant}" is no longer available for "${p.title}".` });
          continue;
        }
        title = `${p.title} (${variant})`;
      }
      priced = { id, kind, title, price: p.price, quantity: toQty(raw.quantity) };
    } else {
      const b = await prisma.book.findFirst({ where: { OR: [{ id: baseId }, { slug: baseId }] } });
      if (!b) {
        problems.push({ id, kind, message: "A book in your basket is no longer listed." });
        continue;
      }
      if (!b.inStock) {
        problems.push({ id, kind, message: `"${b.title}" is out of stock.` });
        continue;
      }
      if (!b.price || !(b.price > 0)) {
        problems.push({ id, kind, message: `"${b.title}" has no online price — please contact us to buy it.` });
        continue;
      }
      priced = { id, kind, title: b.title, price: b.price, quantity: toQty(raw.quantity) };
    }

    if (Number(raw.price) !== priced.price || toQty(raw.quantity) !== priced.quantity) priceChanged = true;
    items.push(priced);
  }

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  return { items, subtotal, problems, priceChanged };
}
