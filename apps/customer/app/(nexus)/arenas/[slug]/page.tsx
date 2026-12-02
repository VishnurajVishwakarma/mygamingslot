import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ArenaDetailView } from "@/components/nexus/arena-detail-view";
import { JsonLd } from "@/components/seo/json-ld";
import { arenas, getArenaAltText, getArenaBySlug, getArenaDeepDive } from "@/lib/nexus-data";
import { SITE_URL, buildArenaJsonLd } from "@/lib/seo-data";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return arenas.map((arena) => ({ slug: arena.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const arena = getArenaBySlug(slug);
  if (!arena) return {};
  const categoryLabel = arena.category === "PC Gaming" ? "PC" : arena.category;
  const title = `${arena.name} – ${categoryLabel} Gaming Cafe in ${arena.neighborhood} from ₹${arena.price}/hr`;
  const description = `Book ${arena.name} in ${arena.neighborhood}. Reserve ${categoryLabel} slots from ₹${arena.price}/hr with live station availability and instant UPI confirmation.`;
  const canonicalPath = `/arenas/${arena.slug}`;
  const ogImage = arena.image.startsWith("http") ? arena.image : `${SITE_URL}${arena.image}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}${canonicalPath}`,
      title,
      description,
      images: [
        {
          url: ogImage,
          alt: getArenaAltText(arena),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function ArenaDetailPage({ params }: Props) {
  const { slug } = await params;
  const arena = getArenaBySlug(slug);
  if (!arena) notFound();
  if (slug !== arena.slug) {
    permanentRedirect(`/arenas/${arena.slug}`);
  }

  const deepDive = getArenaDeepDive(arena);

  return (
    <>
      <JsonLd data={buildArenaJsonLd(arena, deepDive)} />
      <ArenaDetailView arena={arena} />
    </>
  );
}
