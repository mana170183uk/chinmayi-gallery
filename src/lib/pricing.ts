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
