import type { Metadata } from "next";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { GalleryHero } from "@/components/gallery/gallery-hero";
import { GalleryMarquee } from "@/components/gallery/gallery-marquee";
import { GalleryOutro } from "@/components/gallery/gallery-outro";
import { Container } from "@/components/layout/container";
import { getUniverse } from "@/lib/gallery-universe";
import { getGalleryData } from "@/services/gallery.service";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Découvrez les dessins originaux de Paul : portraits, animaux, paysages et personnages imaginés à la main.",
};

export default async function GaleriePage() {
  const data = await getGalleryData();

  const chapters = data.categories
    .map((category, index) => ({
      universe: getUniverse(category.name, index),
      count: data.artworks.filter((artwork) => artwork.category.toLocaleLowerCase("fr") === category.name.toLocaleLowerCase("fr")).length,
    }))
    .filter((chapter) => chapter.count > 0)
    .map((chapter) => chapter.universe.chapter);

  return (
    <div className="pb-24">
      <GalleryHero artworks={data.artworks} chapterCount={chapters.length} />
      <GalleryMarquee words={[...chapters, "Fait main", "Un trait après l’autre"]} />

      <Container id="carnet" className="scroll-mt-24 pt-16 sm:pt-20">
        <GalleryGrid artworks={data.artworks} categories={data.categories} />
        <GalleryOutro />
      </Container>
    </div>
  );
}
