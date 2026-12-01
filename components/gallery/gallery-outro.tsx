import Link from "next/link";
import { ArrowUpRight, Instagram, ShoppingBag } from "lucide-react";
import { ArtistBubble } from "@/components/gallery/artist-bubble";
import { Sparkle } from "@/components/gallery/doodles";
import { cn } from "@/lib/utils";

const actionClass =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition";

export function GalleryOutro() {
  return (
    <section className="relative isolate mt-24 overflow-hidden border-[3px] border-stone-900 bg-[#dcebe3] p-7 shadow-[8px_8px_0_#292524] sm:p-12 lg:p-16">
      <div aria-hidden="true" className="halftone pointer-events-none absolute inset-0 -z-10 opacity-60" />
      <Sparkle className="absolute right-8 top-8 size-8 text-[#f5b04c]" />
      <Sparkle className="absolute bottom-10 right-1/3 hidden size-5 text-orange-700 sm:block" />

      <div className="grid gap-12 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="space-y-6">
          <p className="inline-block -rotate-2 border-2 border-stone-900 bg-[#f5b04c] px-3.5 py-1 font-serif text-2xl text-stone-950 shadow-[3px_3px_0_#292524]">
            À suivre…
          </p>
          <h2 className="text-balance font-serif text-5xl font-bold leading-[0.98] text-stone-950 sm:text-6xl lg:text-7xl">
            Et si la prochaine page
            <br />
            était la <span className="text-orange-800">vôtre</span>&nbsp;?
          </h2>
          <p className="max-w-xl text-lg leading-8 text-stone-700">
            Un portrait, un compagnon à quatre pattes, un décor qui compte&nbsp;: racontez-moi votre histoire, je la
            dessine à la main.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/commande"
              className={cn(actionClass, "bg-stone-950 text-white shadow-[4px_4px_0_#d97745] hover:bg-stone-800")}
            >
              Commander mon dessin <ArrowUpRight className="size-4" />
            </Link>
            <Link
              href="/boutique"
              className={cn(actionClass, "border-2 border-stone-900 bg-[#fffdf8] text-stone-950 hover:bg-white")}
            >
              <ShoppingBag className="size-4" /> Voir la boutique
            </Link>
            <a
              href="https://www.instagram.com/art_ofpaul/"
              target="_blank"
              rel="noreferrer"
              className={cn(actionClass, "px-3 font-medium text-stone-700 hover:text-orange-800")}
            >
              <Instagram className="size-4" /> @art_ofpaul
            </a>
          </div>
        </div>

        <ArtistBubble size="lg" className="lg:pr-4">
          Je réponds vite, promis&nbsp;!
        </ArtistBubble>
      </div>
    </section>
  );
}
