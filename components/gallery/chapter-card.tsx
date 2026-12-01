import type { LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";
import { MediaImage } from "@/components/common/media-image";
import { cn } from "@/lib/utils";
import type { ArtworkCard } from "@/types/app";

export interface Chapter {
  slug: string;
  label: string;
  tagline: string;
  accent: string;
  icon: LucideIcon;
  marker: string;
  thumbs: ArtworkCard[];
  count: number;
}

interface ChapterCardProps {
  chapter: Chapter;
  active: boolean;
  onSelect: (slug: string) => void;
}

export function ChapterCard({ chapter, active, onSelect }: Readonly<ChapterCardProps>) {
  const Icon = chapter.icon;

  return (
    <button
      type="button"
      onClick={() => onSelect(chapter.slug)}
      aria-pressed={active}
      style={{ "--accent": chapter.accent } as CSSProperties}
      className={cn(
        "group relative flex min-h-44 w-[68vw] max-w-64 shrink-0 snap-start flex-col justify-between gap-5 border-[3px] border-stone-900 p-4 text-left transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2 lg:w-auto lg:max-w-none lg:flex-1 lg:basis-44",
        active
          ? "-translate-y-1 bg-stone-950 text-[#fffdf8] shadow-[6px_6px_0_var(--accent)]"
          : "bg-[#fffdf8] text-stone-950 shadow-[5px_5px_0_#d8cfc0] hover:-translate-y-1 hover:shadow-[7px_7px_0_var(--accent)]",
      )}
    >
      <span className="flex items-start justify-between gap-3">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] opacity-70">
          {chapter.marker}
        </span>
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-stone-900 transition duration-300 group-hover:rotate-12"
          style={{ backgroundColor: chapter.accent }}
        >
          <Icon className="size-4 text-stone-950" />
        </span>
      </span>

      <span className="block">
        <span className="block font-serif text-3xl leading-none">{chapter.label}</span>
        <span className={cn("mt-2 block text-xs leading-snug", active ? "text-stone-300" : "text-stone-600")}>
          {chapter.tagline}
        </span>
      </span>

      <span className="flex items-center justify-between gap-3">
        <span className="flex -space-x-3">
          {chapter.thumbs.map((artwork) => (
            <span
              key={artwork.id}
              className={cn(
                "relative block size-8 overflow-hidden rounded-full border-2 bg-[#e8e4da]",
                active ? "border-[#fffdf8]" : "border-stone-900",
              )}
            >
              <MediaImage src={artwork.imageUrl} alt="" className="object-cover" />
            </span>
          ))}
        </span>
        <span className="whitespace-nowrap text-xs font-semibold">
          {chapter.count} dessin{chapter.count > 1 ? "s" : ""}
        </span>
      </span>
    </button>
  );
}
