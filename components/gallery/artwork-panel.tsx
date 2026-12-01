import { Heart } from "lucide-react";
import type { CSSProperties } from "react";
import { MediaImage } from "@/components/common/media-image";
import type { Universe } from "@/lib/gallery-universe";
import { cn } from "@/lib/utils";
import type { ArtworkCard } from "@/types/app";

const ratios = ["aspect-[4/5]", "aspect-square", "aspect-[5/4]", "aspect-[3/4]", "aspect-[4/5]", "aspect-[6/5]"];
const tilts = [
  "-rotate-[1.2deg]",
  "rotate-[1deg]",
  "rotate-[1.6deg]",
  "-rotate-[0.7deg]",
  "rotate-[0.5deg]",
  "-rotate-[1.6deg]",
];
const tapes = [
  "-top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-2",
  "-top-3 left-5 h-6 w-16 -rotate-[24deg]",
  "-top-3 right-10 h-6 w-16 rotate-[18deg]",
  "-top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-1",
];
const tapeColors = ["#f5b04cd9", "#8fc3e3d9", "#e9a3c2d9", "#a9c78ad9"];

interface ArtworkPanelProps {
  artwork: ArtworkCard;
  universe: Universe;
  number: number;
  variant: number;
  order: number;
  favorite: boolean;
  onOpen: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function ArtworkPanel({
  artwork,
  universe,
  number,
  variant,
  order,
  favorite,
  onOpen,
  onToggleFavorite,
}: Readonly<ArtworkPanelProps>) {
  return (
    <li
      className="animate-panel-in mb-12 break-inside-avoid"
      style={{ animationDelay: `${Math.min(order, 9) * 70}ms` }}
    >
      <article className="group relative" style={{ "--accent": universe.accent } as CSSProperties}>
        <button
          type="button"
          onClick={() => onOpen(artwork.id)}
          aria-label={`Voir « ${artwork.title} » en grand`}
          className="block w-full cursor-zoom-in text-left focus-visible:outline-none"
        >
          <span
            className={cn(
              "relative block border-[3px] border-stone-900 bg-[#fffdf8] p-1.5 shadow-[5px_5px_0_#d8cfc0] transition duration-300 ease-out group-hover:-translate-y-1.5 group-hover:rotate-0 group-hover:scale-[1.02] group-hover:shadow-[9px_9px_0_var(--accent)] group-focus-within:-translate-y-1.5 group-focus-within:rotate-0",
              tilts[variant % tilts.length],
            )}
          >
            <span className={cn("relative block overflow-hidden bg-[#e8e4da]", ratios[variant % ratios.length])}>
              <MediaImage
                src={artwork.imageUrl}
                alt={artwork.title}
                className="object-cover transition duration-700 ease-out group-hover:scale-105"
              />
            </span>
            <span
              aria-hidden="true"
              className={cn("tape absolute", tapes[variant % tapes.length])}
              style={{ "--tape": tapeColors[variant % tapeColors.length] } as CSSProperties}
            />
            <span
              aria-hidden="true"
              className="absolute left-3 top-3 -rotate-[4deg] border-2 border-stone-900 bg-[#fffdf8] px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-stone-900"
            >
              N° {String(number).padStart(2, "0")}
            </span>
          </span>

          <span
            className="relative z-10 -mt-4 ml-4 mr-3 block border-2 border-stone-900 px-3.5 py-2 font-serif text-xl leading-tight text-stone-950 shadow-[3px_3px_0_#292524] transition duration-300 group-hover:translate-x-1 sm:text-2xl"
            style={{ backgroundColor: universe.accent }}
          >
            {artwork.title}
          </span>

          <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-xs text-stone-600">
            <span className="font-semibold uppercase tracking-[0.14em]">
              {universe.chapter} · {artwork.year}
            </span>
            {artwork.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-stone-500">
                #{tag.replace(/\s+/g, "")}
              </span>
            ))}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onToggleFavorite(artwork.id)}
          aria-label={favorite ? "Retirer des coups de cœur" : "Ajouter aux coups de cœur"}
          aria-pressed={favorite}
          className={cn(
            "absolute right-3 top-3 z-20 flex size-10 items-center justify-center rounded-full border-2 border-stone-900 bg-[#fffdf8] text-stone-700 shadow-[2px_2px_0_#292524] transition hover:scale-110 hover:text-rose-600 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 sm:opacity-0 sm:group-hover:opacity-100",
            favorite && "text-rose-600 sm:opacity-100",
          )}
        >
          <Heart className={cn("size-[18px]", favorite && "fill-current")} />
        </button>
      </article>
    </li>
  );
}
