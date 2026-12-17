import { NextRequest, NextResponse } from "next/server";
import { parsePounds } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";

// GET /api/artworks/[id] - get a single artwork by slug or id
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const artwork = await prisma.artwork.findFirst({
    where: {
      OR: [{ slug: id }, { id }],
    },
  });

  if (!artwork) {
    return NextResponse.json({ error: "Artwork not found" }, { status: 404 });
  }

  return NextResponse.json(artwork);
}

// PUT /api/artworks/[id] - update an artwork
function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.artwork.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Artwork not found" }, { status: 404 });
    }

    // Only change the web address (slug) when the title actually changed, and
    // keep it unique so a title edit can never make the save fail.
    let slug: string | undefined;
    if (body.title && body.title.trim() !== existing.title.trim()) {
      const base = slugify(body.title) || `artwork-${Date.now()}`;
      slug = base;
      let n = 1;
      while (await prisma.artwork.findFirst({ where: { slug, NOT: { id } } })) {
        n++;
        slug = `${base}-${n}`;
      }
    }

    const artwork = await prisma.artwork.update({
      where: { id },
      data: {
        ...(body.title && { title: body.title }),
        ...(slug && { slug }),
        ...(body.category && { category: body.category }),
        ...(body.medium && { medium: body.medium }),
        ...(body.dimensions !== undefined && { dimensions: body.dimensions }),
        ...(body.year && { year: parseInt(body.year) || existing.year }),
        ...(body.price !== undefined && { price: parsePounds(body.price) ?? 0 }),
        ...(body.framedPrice !== undefined && { framedPrice: parsePounds(body.framedPrice) || null }),
        ...(body.originalPrice !== undefined && { originalPrice: parsePounds(body.originalPrice) || null }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.gradient && { gradient: body.gradient }),
        ...(body.imageUrl !== undefined && { imageUrl: body.imageUrl }),
        ...(body.aspectRatio && { aspectRatio: body.aspectRatio }),
        ...(body.badge !== undefined && { badge: body.badge || null }),
        ...(body.collection && { collection: body.collection }),
        ...(body.featured !== undefined && { featured: Boolean(body.featured) }),
        ...(body.homePick !== undefined && { homePick: Boolean(body.homePick) }),
        ...(body.heroPick !== undefined && { heroPick: Boolean(body.heroPick) }),
      },
    });

    return NextResponse.json(artwork);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update artwork";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE /api/artworks/[id] - delete an artwork
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await prisma.artwork.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
