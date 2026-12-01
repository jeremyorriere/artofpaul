"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Heart, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { MediaImage } from "@/components/common/media-image";
import type { Universe } from "@/lib/gallery-universe";
import { cn } from "@/lib/utils";
import type { ArtworkCard } from "@/types/app";

interface ArtworkViewerProps {
  open: boolean;
  artwork: ArtworkCard;
  universe: Universe;
  number: number;
  position: number;
  total: number;
  favorite: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleFavorite: () => void;
  onStep: (direction: 1 | -1) => void;
}

const stepButtonClass =
  "absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border-2 border-stone-900 bg-[#fffdf8] text-stone-950 shadow-[2px_2px_0_#292524] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700";

export function ArtworkViewer({
  open,
  artwork,
  universe,
  number,
  position,
  total,
  favorite,
  onOpenChange,
  onToggleFavorite,
  onStep,
}: Readonly<ArtworkViewerProps>) {
  const touchStartX = useRef<number | null>(null);
  const Icon = universe.icon;

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") onStep(1);
      if (event.key === "ArrowLeft") onStep(-1);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onStep]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="dialog-overlay fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-sm" />
        <DialogPrimitive.Content
          className="viewer-content fixed inset-0 z-50 m-auto h-fit max-h-[94vh] w-[calc(100%-1.5rem)] max-w-6xl overflow-y-auto border-[3px] border-stone-900 bg-[#f7f4ec] outline-none"
          style={{ boxShadow: `10px 10px 0 ${universe.accent}` }}
        >
          <div className="sticky top-0 z-20 h-0">
            <DialogPrimitive.Close
              aria-label="Fermer"
              className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full border-2 border-stone-900 bg-[#fffdf8] text-stone-950 shadow-[2px_2px_0_#292524] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
            >
              <X className="size-5" />
            </DialogPrimitive.Close>
          </div>

          <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
            <div
              className="relative border-b-[3px] border-stone-900 p-5 sm:p-8 lg:border-b-0 lg:border-r-[3px]"
              style={{ backgroundColor: `${universe.accent}40` }}
            >
              <div aria-hidden="true" className="halftone pointer-events-none absolute inset-0 opacity-60" />
              <div
                className="relative mx-auto h-[min(52vh,26rem)] w-full -rotate-[0.8deg] border-[3px] border-stone-900 bg-[#fffdf8] p-2 shadow-[6px_6px_0_#292524] lg:h-[min(72vh,40rem)]"
                onTouchStart={(event) => {
                  touchStartX.current = event.touches[0].clientX;
                }}
                onTouchEnd={(event) => {
                  if (touchStartX.current === null) return;
                  const delta = event.changedTouches[0].clientX - touchStartX.current;
                  touchStartX.current = null;
                  if (Math.abs(delta) > 50) onStep(delta < 0 ? 1 : -1);
                }}
              >
                <div className="relative size-full">
                  <MediaImage src={artwork.imageUrl} alt={artwork.title} priority className="object-contain" />
                </div>
                <span aria-hidden="true" className="tape absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-2" />
              </div>

              {total > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => onStep(-1)}
                    aria-label="Dessin précédent"
                    className={cn(stepButtonClass, "left-1 sm:left-2")}
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onStep(1)}
                    aria-label="Dessin suivant"
                    className={cn(stepButtonClass, "right-1 sm:right-2")}
                  >
                    <ChevronRight className="size-5" />
                  </button>
                </>
              ) : null}
            </div>

            <div className="flex flex-col gap-6 p-6 sm:p-8 lg:p-10">
              <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-stone-600">
                <span
                  className="flex size-9 items-center justify-center rounded-full border-2 border-stone-900 shadow-[2px_2px_0_#292524]"
                  style={{ backgroundColor: universe.accent }}
                >
                  <Icon className="size-4 text-stone-950" />
                </span>
                {universe.chapter}
              </p>

              <div>
                <DialogPrimitive.Title className="pr-10 font-serif text-4xl font-bold leading-[1.02] text-stone-950 sm:text-5xl">
                  {artwork.title}
                </DialogPrimitive.Title>
                <p className="mt-3 font-mono text-xs uppercase tracking-[0.16em] text-stone-500">
                  N° {String(number).padStart(2, "0")} · {artwork.year}
                </p>
              </div>

              <DialogPrimitive.Description
                className="border-l-4 pl-4 text-base leading-7 text-stone-700"
                style={{ borderColor: universe.accent }}
              >
                {artwork.description ?? universe.note}
              </DialogPrimitive.Description>

              {artwork.tags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {artwork.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border-2 border-stone-900 bg-[#fffdf8] px-3 py-1 text-sm font-medium text-stone-800"
                    >
                      #{tag.replace(/\s+/g, "")}
                    </span>
                  ))}
                </div>
              ) : null}

              <p className="-rotate-2 font-serif text-2xl text-stone-500">— Pa’po</p>

              <div className="mt-auto flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href={`/commande?type=${universe.drawingType}`}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-stone-950 px-6 text-sm font-semibold text-white shadow-[4px_4px_0_#d97745] transition hover:bg-stone-800"
                >
                  Commander dans cet univers <ArrowUpRight className="size-4" />
                </Link>
                <button
                  type="button"
                  onClick={onToggleFavorite}
                  aria-pressed={favorite}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-stone-900 bg-[#fffdf8] px-5 text-sm font-semibold text-stone-900 transition hover:bg-white"
                >
                  <Heart className={cn("size-4", favorite && "fill-rose-500 text-rose-500")} />
                  {favorite ? "Retirer des coups de cœur" : "Garder en coup de cœur"}
                </button>
              </div>

              {total > 1 ? (
                <p className="flex items-center justify-between border-t-2 border-dashed border-stone-300 pt-4 text-xs text-stone-500">
                  <span>{position >= 0 ? `${position + 1} sur ${total}` : `${total} dessins`}</span>
                  <span className="hidden sm:inline">← → pour feuilleter</span>
                </p>
              ) : null}
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
