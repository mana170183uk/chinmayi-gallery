"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { addToCart, toggleWishlist } from "@/lib/store";
import ArtworkCard from "@/components/ArtworkCard";
import { discountPercent, artworkPrice } from "@/lib/pricing";
import type { Artwork } from "@/data/artworks";

interface Props {
  artwork: Artwork;
  related: Artwork[];
}

export default function ArtworkDetailClient({ artwork, related }: Props) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const hasBoth = artwork.price > 0 && !!artwork.framedPrice && artwork.framedPrice > 0;
  const [framed, setFramed] = useState(false);
  // Put the chosen version in the cart. Framed gets its own cart id so a buyer
  // can have both versions, and the order shows "(Framed)".
  const addChosenToCart = () => {
    if (hasBoth && framed) {
      addToCart({ id: `${artwork.id}::framed`, kind: "artwork", title: `${artwork.title} (Framed)`, price: artwork.framedPrice!, imageUrl: artwork.imageUrl, slug: artwork.slug, subtitle: artwork.medium });
    } else {
      addToCart(artwork);
    }
  };

  return (
    <section className="min-h-screen pt-32 sm:pt-36 md:pt-40 pb-20 sm:pb-24 relative z-[1]">
      {/* Breadcrumb */}
      <div className="px-4 sm:px-6 md:px-14 mb-6 sm:mb-8 max-w-[1400px] mx-auto">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-[13px]" style={{ color: "var(--text3)" }}>
          <Link href="/" className="hover:text-[var(--gold)] transition-colors">Home</Link>
          <span>/</span>
          <Link href="/gallery" className="hover:text-[var(--gold)] transition-colors">Art Gallery</Link>
          <span>/</span>
          <span style={{ color: "var(--text)" }}>{artwork.title}</span>
        </motion.div>
      </div>

      <div className="px-4 sm:px-6 md:px-14 max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 sm:gap-12 lg:gap-16 items-start">
          {/* Image - clickable for full view */}
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <div
              className="rounded-2xl overflow-hidden border relative group cursor-zoom-in"
              style={{ boxShadow: "var(--art-glow), var(--art-shadow)", borderColor: "var(--border2)" }}
              onClick={() => setLightboxOpen(true)}
            >
              <div className="relative" style={{ background: "var(--bg-card)" }}>
                {artwork.imageUrl ? (
                  <img src={artwork.imageUrl} alt={artwork.title} className="w-full h-auto block" />
                ) : (
                  <div className="art-gradient" style={{ background: artwork.gradient, aspectRatio: artwork.aspectRatio || "3/4", minHeight: "500px" }} />
                )}
              </div>
              {/* Zoom hint */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-center justify-center">
                <div className="px-4 py-2 rounded-full text-[13px] font-medium backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: "rgba(0,0,0,0.6)", color: "white" }}>
                  🔍 Click to view full size
                </div>
              </div>
            </div>
          </motion.div>

          {/* Details */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
            <div className="text-[11px] tracking-[3px] uppercase font-semibold mb-3" style={{ color: "var(--gold)" }}>
              {artwork.category} &bull; {artwork.year}
            </div>
            <h1 className="font-[Playfair_Display] text-[clamp(32px,4vw,48px)] font-bold mb-3">{artwork.title}</h1>
            <div className="text-[15px] italic mb-1" style={{ color: "var(--text2)" }}>{artwork.medium}</div>
            <div className="text-[14px] mb-8" style={{ color: "var(--text3)" }}>{artwork.dimensions}</div>

            <div className="mb-2">
              {artwork.badge === "sold" ? (
                <div className="font-[Playfair_Display] text-[28px] font-medium" style={{ color: "#E94560" }}>Sold</div>
              ) : artwork.badge === "nfs" || artwork.badge === "unavailable" ? (
                <div>
                  <div className="font-[Playfair_Display] text-[32px] font-bold" style={{ color: "#FFD66B" }}>Not For Sale</div>
                  <div className="text-[13px] mt-1" style={{ color: "var(--text3)" }}>
                    This piece is part of the artist&rsquo;s private collection.
                  </div>
                </div>
              ) : artwork.price || artwork.framedPrice ? (
                <div className="space-y-1">
                  {artwork.price > 0 && (
                    <div className="flex items-baseline gap-3">
                      <span className="text-[13px] uppercase tracking-wider font-medium" style={{ color: "var(--text3)" }}>Unframed</span>
                      <span className="font-[Playfair_Display] text-[32px] font-bold" style={{ color: "var(--gold)" }}>£{artwork.price.toLocaleString()}</span>
                      {artwork.originalPrice && <span className="text-[16px] line-through font-normal" style={{ color: "var(--text3)" }}>£{artwork.originalPrice.toLocaleString()}</span>}
                      {discountPercent(artwork.price, artwork.originalPrice) && <span className="px-2 py-0.5 rounded text-[11px] font-bold tracking-wide" style={{ background: "#E94560", color: "#fff" }}>{discountPercent(artwork.price, artwork.originalPrice)}% OFF</span>}
                    </div>
                  )}
                  {artwork.framedPrice && artwork.framedPrice > 0 && (
                    <div className="flex items-baseline gap-3">
                      <span className="text-[13px] uppercase tracking-wider font-medium" style={{ color: "var(--text3)" }}>Framed</span>
                      <span className="font-[Playfair_Display] text-[32px] font-bold" style={{ color: "var(--gold)" }}>£{artwork.framedPrice.toLocaleString()}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="font-[Playfair_Display] text-[22px]" style={{ color: "var(--text3)" }}>Contact for price</div>
              )}
            </div>
            <div className="text-[12px] mb-8" style={{ color: "var(--text3)" }}>Certificate of Authenticity included</div>

            {artwork.badge !== "sold" && artwork.badge !== "nfs" && artwork.badge !== "unavailable" && (
              <>
              {hasBoth && (artworkPrice(artwork) > 0) && (
                <div className="flex gap-2 mb-4" role="radiogroup" aria-label="Choose framed or unframed">
                  {[{ v: false, label: `Unframed \u00b7 \u00a3${artwork.price.toLocaleString()}` }, { v: true, label: `Framed \u00b7 \u00a3${artwork.framedPrice!.toLocaleString()}` }].map((o) => (
                    <button key={o.label} type="button" role="radio" aria-checked={framed === o.v} onClick={() => setFramed(o.v)}
                      className="px-4 py-2 rounded-md text-[13px] font-semibold border transition-colors"
                      style={{ borderColor: framed === o.v ? "var(--gold)" : "var(--border)", color: framed === o.v ? "var(--gold)" : "var(--text2)" }}>
                      {o.label}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex gap-2 sm:gap-3 items-center flex-wrap mb-10">
                <button onClick={addChosenToCart} className="flex-1 basis-full sm:basis-auto sm:min-w-[200px] inline-flex items-center justify-center gap-2.5 px-6 sm:px-10 py-3 sm:py-4 rounded-md font-bold text-[13px] tracking-wider uppercase transition-all hover:-translate-y-0.5 hover:shadow-lg" style={{ background: "linear-gradient(135deg, var(--gold), var(--gold2))", color: "#1A1830" }}>Add to Cart</button>
                <Link href={`/contact?subject=Make%20an%20Offer&item=${encodeURIComponent(artwork.title)}`} className="flex-1 sm:flex-none text-center px-4 sm:px-8 py-3 sm:py-4 rounded-md text-[13px] font-semibold tracking-wider uppercase border transition-all hover:border-[var(--gold)] hover:text-[var(--gold)]" style={{ borderColor: "var(--border)", color: "var(--text)" }}>Make an Offer</Link>
                <button onClick={() => toggleWishlist(artwork.id)} className="w-[48px] h-[48px] sm:w-[52px] sm:h-[52px] rounded-lg inline-flex items-center justify-center border text-[20px] transition-all hover:border-[var(--rose)] hover:text-[var(--rose)]" style={{ borderColor: "var(--border)", color: "var(--text2)" }}>♡</button>
              </div>
              </>
            )}

            <div className="border-t pt-8 mb-8" style={{ borderColor: "var(--border)" }}>
              <h4 className="text-[18px] font-semibold mb-4">About This Artwork</h4>
              <p className="text-[15px] leading-relaxed" style={{ color: "var(--text2)" }}>{artwork.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              {[
                { label: "Medium", value: artwork.medium },
                { label: "Dimensions", value: artwork.dimensions },
                { label: "Year", value: String(artwork.year) },
                { label: "Category", value: artwork.category },
              ].map((d) => (
                <div key={d.label} className="p-4 rounded-lg border" style={{ background: "var(--bg2)", borderColor: "var(--border)" }}>
                  <div className="text-[11px] uppercase tracking-wider font-semibold mb-1" style={{ color: "var(--gold)" }}>{d.label}</div>
                  <div className="text-[14px] capitalize">{d.value}</div>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t pt-8" style={{ borderColor: "var(--border)" }}>
              {["✓ Certificate of Authenticity included", "✓ Museum-grade materials and archival varnish", "✓ Professionally packaged for safe delivery"].map((item) => (
                <div key={item} className="text-[13px]" style={{ color: "var(--text2)" }}>{item}</div>
              ))}
            </div>

            <div className="mt-6 p-4 rounded-lg border" style={{ background: "var(--bg2)", borderColor: "var(--border)" }}>
              <div className="text-[11px] uppercase tracking-wider font-semibold mb-2" style={{ color: "var(--gold)" }}>Postage</div>
              <p className="text-[13px] leading-relaxed" style={{ color: "var(--text2)" }}>
                Postage is charged separately and shown at checkout.
                Local delivery within Essex is free. UK deliveries outside Essex have a small flat-rate postage fee,
                and international orders are charged at standard tracked-shipping rates based on the destination country.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Related Works */}
      {related.length > 0 && (
        <div className="px-6 md:px-14 mt-24 max-w-[1400px] mx-auto">
          <h3 className="text-[28px] font-semibold mb-8 text-center">More Like This</h3>
          <div className="masonry-grid">
            {related.map((art, i) => <ArtworkCard key={art.id} artwork={art} index={i} />)}
          </div>
        </div>
      )}

      {/* Full-Screen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="cursor-zoom-out"
            style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, background: "#000" }}
            onClick={() => setLightboxOpen(false)}
          >
            {/* Close button — larger on touch devices for easier tapping */}
            <button
              onClick={() => setLightboxOpen(false)}
              className="rounded-full flex items-center justify-center text-white text-3xl transition-all hover:bg-white/10"
              style={{ position: "absolute", top: 12, right: 12, width: 48, height: 48, zIndex: 10, background: "rgba(0,0,0,0.4)" }}
              aria-label="Close lightbox"
            >
              &times;
            </button>

            {/* Full-size image - fills entire screen */}
            {artwork.imageUrl ? (
              <motion.img
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.3 }}
                src={artwork.imageUrl}
                alt={artwork.title}
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  padding: 4,
                }}
              />
            ) : (
              <div
                className="art-gradient"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  background: artwork.gradient,
                }}
              />
            )}

            {/* Title and price overlay at bottom */}
            <div
              className="flex items-center justify-between px-6 py-3"
              style={{ position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 10, background: "linear-gradient(transparent, rgba(0,0,0,0.8))" }}
            >
              <div>
                <h3 className="text-white text-[16px] font-[Cormorant_Garamond] font-semibold">{artwork.title}</h3>
                <p className="text-white/50 text-[12px]">{artwork.medium} &bull; {artwork.dimensions}</p>
              </div>
              <div className="flex items-center gap-4">
                {artworkPrice(artwork) > 0 && (
                  <span className="text-white font-[Playfair_Display] text-[20px] font-bold" style={{ color: "var(--gold)" }}>
                    £{artworkPrice(artwork).toLocaleString()}
                  </span>
                )}
                {artwork.badge !== "sold" && (
                  <button
                    onClick={(e) => { e.stopPropagation(); addToCart(artwork); setLightboxOpen(false); }}
                    className="px-6 py-2 rounded-md font-bold text-[11px] tracking-wider uppercase transition-all hover:shadow-lg"
                    style={{ background: "linear-gradient(135deg, var(--gold), var(--gold2))", color: "#1A1830" }}
                  >
                    Add to Cart
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
