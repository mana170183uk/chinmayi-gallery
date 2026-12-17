// Shared discount helper. Returns the whole-number percent off when there's a
// genuine discount (originalPrice strictly greater than the current price),
// otherwise null so callers can simply do `pct && <Badge/>`.
export function discountPercent(
  price?: number | null,
  originalPrice?: number | null
): number | null {
  if (!price || !originalPrice || originalPrice <= price) return null;
  return Math.round((1 - price / originalPrice) * 100);
}

// The price a buyer actually pays for an artwork. The admin form has separate
// "Unframed" and "Framed" price fields and many pieces only have a framed
// price, so fall back to framedPrice when the unframed price is empty/0.
export function artworkPrice(a: { price?: number | null; framedPrice?: number | null }): number {
  if (a.price && a.price > 0) return a.price;
  if (a.framedPrice && a.framedPrice > 0) return a.framedPrice;
  return 0;
}

// Parse a price typed in the admin into whole pounds. Accepts "45", "45.50",
// "£1,200", " 1200 " etc. Returns null for empty/invalid input.
export function parsePounds(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return Number.isFinite(v) ? Math.round(v) : null;
  const n = parseFloat(String(v).replace(/[£,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
}
