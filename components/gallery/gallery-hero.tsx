import Link from "next/link";
import { ArrowDown, ArrowUpRight, Instagram } from "lucide-react";
import { MediaImage } from "@/components/common/media-image";
import { ArtistBubble } from "@/components/gallery/artist-bubble";
import { Burst, Sparkle, Squiggle } from "@/components/gallery/doodles";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ArtworkCard } from "@/types/app";

const instagramUrl = "https://www.instagram.com/art_ofpaul/";

const collageSlots = [
  {
    frame: "left-[2%] top-[7%] w-[56%] -rotate-3",
    ratio: "aspect-[4/5]",
    tape: "-top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-2",
  },
  {
    frame: "right-0 top-0 w-[42%] rotate-[4deg]",
    ratio: "aspect-square",
    tape: "-right-3 top-3 h-6 w-16 rotate-[38deg] [--tape:rgba(143,195,227,0.85)]",
  },
  {
    frame: "bottom-[4%] right-[1%] w-[47%] -rotate-2",
    ratio: "aspect-[5/4]",
    tape: "-top-3 left-3 h-6 w-16 -rotate-[32deg] [--tape:rgba(233,163,194,0.85)]",
  },
];

interface GalleryHeroProps {
  artworks: ArtworkCard[];
  chapterCount: number;
}

export function GalleryHero({ artworks, chapterCount }: Readonly<GalleryHeroProps>) {
  const picks = [...artworks.filter((item) => item.featured), ...artworks.filter((item) => !item.featured)].slice(0, 3);

  return (
    <section className="relative isolate overflow-hidden border-b border-stone-300/70">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_82%_18%,rgba(143,195,227,0.5),transparent_38%),radial-gradient(ellipse_at_8%_92%,rgba(245,176,76,0.22),transparent_36%),radial-gradient(ellipse_at_52%_62%,rgba(233,163,194,0.22),transparent_34%)]"
      />
      <div
        aria-hidden="true"
        className="halftone pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-1/2 opacity-70 [mask-image:linear-gradient(to_left,black,transparent)] lg:block"
      />

      <Container className="grid gap-16 pb-20 pt-12 sm:pt-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10 lg:pb-24 lg:pt-20">
        <div className="animate-fade-up space-y-7">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
            <span>Art of Paul</span>
            <span className="text-orange-700">/</span>
            <span>Le carnet d’atelier</span>
          </p>

          <h1 className="text-balance font-serif text-6xl font-bold leading-[0.95] tracking-tight text-stone-950 sm:text-7xl lg:text-[5.5rem]">
            Bienvenue dans
            <br />
            mon{" "}
            <span className="relative inline-block text-orange-800">
              univers
              <Squiggle className="absolute -bottom-3 left-0 h-3 w-full text-[#f5b04c]" />
            </span>
            .
          </h1>

          <p className="max-w-xl text-lg leading-8 text-stone-600 sm:text-xl">
            Des visages, des bêtes, des paysages et des héros d’encre&nbsp;: tout est dessiné à la main, un trait après
            l’autre. Prenez le temps de feuilleter, il y a de quoi s’y perdre.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="h-12 gap-2 rounded-full bg-stone-950 px-6 text-white shadow-[4px_4px_0_#d97745] hover:bg-stone-800"
            >
              <a href="#carnet">
                Feuilleter le carnet <ArrowDown className="size-4" />
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 rounded-full border-stone-400 bg-[#fffdf8]/70 px-6 text-stone-900 hover:bg-white"
            >
              <Link href="/commande">Commander mon dessin</Link>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pt-2 text-sm font-semibold text-stone-800">
            <span className="-rotate-2 border-2 border-stone-900 bg-[#fffdf8] px-3 py-1 shadow-[2px_2px_0_#292524]">
              {artworks.length} dessin{artworks.length > 1 ? "s" : ""}
            </span>
            <span className="rotate-1 border-2 border-stone-900 bg-[#f5b04c] px-3 py-1 shadow-[2px_2px_0_#292524]">
              {chapterCount} chapitre{chapterCount > 1 ? "s" : ""}
            </span>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-medium text-stone-700 transition hover:text-orange-800"
            >
              <Instagram className="size-4" />
              @art_ofpaul
              <ArrowUpRight className="size-4" />
            </a>
          </div>
        </div>

        <div className="animate-fade-up-delay-2 relative mx-auto w-full max-w-[540px]">
          <div className="relative aspect-[1/1.02]">
            {picks.map((artwork, index) => {
              const slot = collageSlots[index];
              return (
                <figure
                  key={artwork.id}
                  className={cn(
                    "absolute border-[3px] border-stone-900 bg-[#fffdf8] p-1.5 pb-7 shadow-[6px_6px_0_#d8cfc0]",
                    slot.frame,
                  )}
                  style={{ zIndex: 10 + index }}
                >
                  <div className={cn("relative overflow-hidden bg-[#e8e4da]", slot.ratio)}>
                    <MediaImage
                      src={artwork.imageUrl}
                      alt={artwork.title}
                      priority={index === 0}
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="absolute inset-x-2 bottom-0.5 truncate font-serif text-base text-stone-800">
                    {artwork.title}
                  </figcaption>
                  <span aria-hidden="true" className={cn("tape absolute", slot.tape)} />
                </figure>
              );
            })}

            {picks.length === 0 ? (
              <figure className="absolute inset-x-[8%] top-[4%] z-10 -rotate-2 border-[3px] border-stone-900 bg-[#fffdf8] p-1.5 shadow-[6px_6px_0_#d8cfc0]">
                <div className="relative aspect-[5/5.4] overflow-hidden">
                  <MediaImage src="/hero-art.svg" alt="Illustration originale de Paul" priority className="object-cover" />
                </div>
              </figure>
            ) : null}

            <div className="absolute -left-3 top-[1%] z-30 size-24 -rotate-12 sm:-left-5 sm:size-28">
              <Burst className="absolute inset-0 size-full text-[#f5b04c]" />
              <span className="relative flex size-full items-center justify-center text-center font-serif text-xl leading-[0.95] text-stone-950">
                Fait
                <br />
                main&nbsp;!
              </span>
            </div>

            <Sparkle className="absolute right-[44%] top-[48%] z-20 size-5 text-orange-700" />
            <Sparkle className="absolute -right-2 top-[46%] z-20 size-7 text-sky-500" />
            <Sparkle className="absolute bottom-[40%] left-[0%] z-20 size-6 text-pink-400" />
          </div>

          <ArtistBubble className="mt-7 sm:absolute sm:bottom-0 sm:left-0 sm:z-30 sm:mt-0">
            Psst… entrez, c’est ouvert&nbsp;!
          </ArtistBubble>
        </div>
      </Container>
    </section>
  );
}
