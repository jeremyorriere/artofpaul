"use client";

import { BookOpen, Heart, Search, X } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import { ArtworkPanel } from "@/components/gallery/artwork-panel";
import { ArtworkViewer } from "@/components/gallery/artwork-viewer";
import { ChapterCard, type Chapter } from "@/components/gallery/chapter-card";
import { ScribbleArrow } from "@/components/gallery/doodles";
import { useFavorites } from "@/components/gallery/favorites-provider";
import { getUniverse } from "@/lib/gallery-universe";
import { cn } from "@/lib/utils";
import type { ArtworkCard, CategoryOption } from "@/types/app";

interface GalleryGridProps {
  artworks: ArtworkCard[];
  categories: CategoryOption[];
}

const normalize = (value: string) => value.trim().toLocaleLowerCase("fr");
const pad = (value: number) => String(value).padStart(2, "0");

export function GalleryGrid({ artworks, categories }: Readonly<GalleryGridProps>) {
  const [selectedChapter, setSelectedChapter] = useState("all");
  const [query, setQuery] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const headingRef = useRef<HTMLDivElement>(null);
  const { isFavorite, toggleFavorite } = useFavorites();

  const groups = useMemo(
    () =>
      categories
        .map((category, index) => ({
          slug: category.slug,
          name: category.name,
          universe: getUniverse(category.name, index),
          items: artworks.filter((artwork) => normalize(artwork.category) === normalize(category.name)),
        }))
        .filter((group) => group.items.length > 0),
    [artworks, categories],
  );

  const chapters = useMemo<Chapter[]>(
    () => [
      {
        slug: "all",
        label: "Tout le carnet",
        tagline: "Tous les chapitres, des plus récents aux plus anciens.",
        accent: "#f5b04c",
        icon: BookOpen,
        marker: "Sommaire",
        thumbs: artworks.slice(0, 3),
        count: artworks.length,
      },
      ...groups.map((group, index) => ({
        slug: group.slug,
        label: group.universe.chapter,
        tagline: group.universe.tagline,
        accent: group.universe.accent,
        icon: group.universe.icon,
        marker: `Chap. ${pad(index + 1)}`,
        thumbs: group.items.slice(0, 3),
        count: group.items.length,
      })),
    ],
    [artworks, groups],
  );

  const universeByCategory = useMemo(
    () => new Map(groups.map((group) => [normalize(group.name), group.universe])),
    [groups],
  );
  const catalog = useMemo(
    () => new Map(artworks.map((artwork, index) => [artwork.id, { index, number: artworks.length - index }])),
    [artworks],
  );

  const currentChapter = chapters.find((chapter) => chapter.slug === selectedChapter) ?? chapters[0];
  const chapterNumber = chapters.indexOf(currentChapter);
  const CurrentIcon = currentChapter.icon;

  const scoped = useMemo(
    () => (currentChapter.slug === "all" ? artworks : (groups.find((group) => group.slug === currentChapter.slug)?.items ?? artworks)),
    [artworks, currentChapter.slug, groups],
  );
  const favoriteCount = useMemo(() => scoped.filter((artwork) => isFavorite(artwork.id)).length, [isFavorite, scoped]);

  const filtered = useMemo(() => {
    const normalizedQuery = normalize(query);

    return scoped.filter((artwork) => {
      if (onlyFavorites && !isFavorite(artwork.id)) return false;
      if (normalizedQuery.length === 0) return true;

      return (
        normalize(artwork.title).includes(normalizedQuery) ||
        normalize(artwork.category).includes(normalizedQuery) ||
        artwork.tags.some((tag) => normalize(tag).includes(normalizedQuery))
      );
    });
  }, [isFavorite, onlyFavorites, query, scoped]);

  const activeArtwork = activeId ? artworks.find((artwork) => artwork.id === activeId) : undefined;

  const openArtwork = useCallback((id: string) => {
    setActiveId(id);
    setViewerOpen(true);
  }, []);

  const stepArtwork = useCallback(
    (direction: 1 | -1) => {
      if (filtered.length === 0) return;

      setActiveId((current) => {
        const index = filtered.findIndex((artwork) => artwork.id === current);
        const start = index === -1 ? (direction === 1 ? -1 : 0) : index;
        return filtered[(start + direction + filtered.length) % filtered.length].id;
      });
    },
    [filtered],
  );

  const selectChapter = (slug: string) => {
    setSelectedChapter(slug);
    setQuery("");
    setOnlyFavorites(false);

    // Sur mobile, la planche est loin sous le sommaire : on amène le chapitre à l’écran.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      headingRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  };

  const resetFilters = () => {
    setQuery("");
    setOnlyFavorites(false);
  };

  return (
    <div>
      <div className="flex items-end gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Sommaire</p>
          <h2 className="mt-2 font-serif text-4xl font-bold leading-none text-stone-950 sm:text-5xl">
            Par où on commence&nbsp;?
          </h2>
        </div>
        <ScribbleArrow className="mb-1 hidden h-12 w-16 rotate-[80deg] text-orange-700 sm:block" />
      </div>

      <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-5 pt-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
        {chapters.map((chapter) => (
          <ChapterCard
            key={chapter.slug}
            chapter={chapter}
            active={chapter.slug === currentChapter.slug}
            onSelect={selectChapter}
          />
        ))}
      </div>

      <div ref={headingRef} className="mt-14 flex scroll-mt-24 flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div key={currentChapter.slug} className="animate-panel-in flex items-center gap-4">
          <span
            className="flex size-14 shrink-0 -rotate-6 items-center justify-center rounded-full border-[3px] border-stone-900 shadow-[3px_3px_0_#292524]"
            style={{ backgroundColor: currentChapter.accent }}
          >
            <CurrentIcon className="size-6 text-stone-950" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
              {chapterNumber > 0 ? `Chapitre ${pad(chapterNumber)}` : "Du plus récent au plus ancien"}
            </p>
            <h3 className="font-serif text-4xl font-bold leading-none text-stone-950 sm:text-5xl">
              {currentChapter.label}
            </h3>
            <p className="mt-2 max-w-xl text-stone-600">{currentChapter.tagline}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex h-11 min-w-0 items-center gap-2 rounded-full border-2 border-stone-900 bg-[#fffdf8] px-4 text-stone-500 shadow-[3px_3px_0_#d8cfc0] transition focus-within:shadow-[3px_3px_0_#d97745] sm:w-60">
            <Search aria-hidden="true" className="size-4 shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Chercher un dessin"
              aria-label="Chercher un dessin"
              className="w-full bg-transparent text-sm text-stone-950 outline-none placeholder:text-stone-400"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Effacer la recherche"
                className="shrink-0 rounded-full p-1 transition hover:bg-stone-200/70"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </label>

          <button
            type="button"
            onClick={() => setOnlyFavorites((current) => !current)}
            aria-pressed={onlyFavorites}
            className={cn(
              "inline-flex h-11 items-center justify-center gap-2 rounded-full border-2 border-stone-900 px-4 text-sm font-semibold text-stone-900 transition",
              onlyFavorites
                ? "bg-rose-100 shadow-[3px_3px_0_#e11d48]"
                : "bg-[#fffdf8] shadow-[3px_3px_0_#d8cfc0] hover:bg-white",
            )}
          >
            <Heart className={cn("size-4", favoriteCount > 0 && "fill-rose-500 text-rose-500")} />
            Coups de cœur
            {favoriteCount > 0 ? (
              <span className="rounded-full bg-stone-950 px-2 text-xs leading-5 text-white">{favoriteCount}</span>
            ) : null}
          </button>
        </div>
      </div>

      <p className="mt-6 border-t-2 border-dashed border-stone-300 pt-4 font-mono text-xs uppercase tracking-[0.16em] text-stone-500">
        {pad(filtered.length)} dessin{filtered.length > 1 ? "s" : ""} sur la planche
      </p>

      {filtered.length === 0 ? (
        <div className="mt-8 border-[3px] border-dashed border-stone-400 bg-[#fffdf8]/60 px-6 py-16 text-center">
          <p className="font-serif text-3xl text-stone-950 sm:text-4xl">
            {onlyFavorites && favoriteCount === 0 && query.length === 0
              ? "Pas encore de coup de cœur…"
              : "Rien par ici… pour l’instant."}
          </p>
          <p className="mx-auto mt-3 max-w-md text-stone-600">
            {onlyFavorites && favoriteCount === 0 && query.length === 0
              ? "Touchez le cœur d’un dessin pour le garder ici, à portée de main."
              : "Essayez un autre mot, ou ouvrez un autre chapitre du carnet."}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 inline-flex h-11 items-center rounded-full border-2 border-stone-900 bg-[#f5b04c] px-6 text-sm font-semibold text-stone-950 shadow-[3px_3px_0_#292524] transition hover:-translate-y-0.5"
          >
            Revenir à tous les dessins
          </button>
        </div>
      ) : (
        <ul
          key={`${currentChapter.slug}-${onlyFavorites}`}
          role="list"
          className="mt-10 columns-1 gap-x-9 sm:columns-2 lg:columns-3"
        >
          {filtered.map((artwork, order) => {
            const entry = catalog.get(artwork.id);

            return (
              <ArtworkPanel
                key={artwork.id}
                artwork={artwork}
                universe={universeByCategory.get(normalize(artwork.category)) ?? getUniverse(artwork.category)}
                number={entry?.number ?? order + 1}
                variant={entry?.index ?? order}
                order={order}
                favorite={isFavorite(artwork.id)}
                onOpen={openArtwork}
                onToggleFavorite={toggleFavorite}
              />
            );
          })}
        </ul>
      )}

      {activeArtwork ? (
        <ArtworkViewer
          open={viewerOpen}
          artwork={activeArtwork}
          universe={universeByCategory.get(normalize(activeArtwork.category)) ?? getUniverse(activeArtwork.category)}
          number={catalog.get(activeArtwork.id)?.number ?? 0}
          position={filtered.findIndex((artwork) => artwork.id === activeArtwork.id)}
          total={filtered.length}
          favorite={isFavorite(activeArtwork.id)}
          onOpenChange={setViewerOpen}
          onToggleFavorite={() => toggleFavorite(activeArtwork.id)}
          onStep={stepArtwork}
        />
      ) : null}
    </div>
  );
}
