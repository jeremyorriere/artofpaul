"use client";

import Link from "next/link";
import { ArrowUpRight, Search, ShoppingCart } from "lucide-react";
import { useMemo, useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { MediaImage } from "@/components/common/media-image";
import { formatPrice } from "@/lib/utils";
import type { ProductCard } from "@/types/app";

interface ShopGridProps {
  products: ProductCard[];
}

type SortKey = "featured" | "price-asc" | "price-desc";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Sélection" },
  { value: "price-asc", label: "Prix croissant" },
  { value: "price-desc", label: "Prix décroissant" },
];

export function ShopGrid({ products }: Readonly<ShopGridProps>) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const { addItem } = useCart();

  const categories = useMemo(
    () =>
      Array.from(new Set(products.map((product) => product.category))).map((name) => ({
        name,
        cover: products.find((product) => product.category === name)?.imageUrl ?? "",
        count: products.filter((product) => product.category === name).length,
      })),
    [products],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesCategory = category === "all" || product.category === category;
      const matchesSearch =
        needle.length === 0 ||
        product.name.toLowerCase().includes(needle) ||
        product.description.toLowerCase().includes(needle);
      return matchesCategory && matchesSearch;
    });

    if (sort === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [category, products, query, sort]);

  const reset = () => {
    setCategory("all");
    setQuery("");
    setSort("featured");
  };

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {categories.map((item) => {
          const active = category === item.name;
          return (
            <button
              key={item.name}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(active ? "all" : item.name)}
              className={`group relative aspect-[4/3] overflow-hidden border-2 border-stone-900 bg-[#fffdf8] text-left transition duration-300 hover:-translate-y-1 ${
                active ? "shadow-[6px_6px_0_#d97745]" : "shadow-[4px_4px_0_#d8cfc0] hover:shadow-[6px_6px_0_#d8cfc0]"
              }`}
            >
              {item.cover ? (
                <MediaImage
                  src={item.cover}
                  alt=""
                  className="object-cover transition duration-700 group-hover:scale-[1.05]"
                />
              ) : null}
              <span className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-stone-950/10 to-transparent" />
              <span className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 text-[#fffdf8]">
                <span className="font-serif text-lg font-bold leading-tight sm:text-xl">{item.name}</span>
                <span className="font-mono text-xs opacity-80">{String(item.count).padStart(2, "0")}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-4 border-y border-stone-300 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-stone-600">
          <span className="font-semibold text-stone-950">{filtered.length}</span> création{filtered.length > 1 ? "s" : ""}
          {category !== "all" ? (
            <>
              {" "}dans <span className="font-semibold text-stone-950">{category}</span>
              <button type="button" onClick={() => setCategory("all")} className="ml-2 underline decoration-orange-700 underline-offset-4 hover:text-orange-800">
                Tout voir
              </button>
            </>
          ) : null}
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex h-11 items-center gap-3 rounded-full border-2 border-stone-900 bg-[#fffdf8] px-4">
            <Search className="size-4 text-stone-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher"
              aria-label="Rechercher un produit"
              className="w-full bg-transparent text-sm outline-none placeholder:text-stone-400 sm:w-52"
            />
          </label>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            aria-label="Trier les produits"
            className="h-11 rounded-full border-2 border-stone-900 bg-[#fffdf8] px-4 text-sm font-medium text-stone-900 outline-none"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mx-auto max-w-xl space-y-4 border-2 border-dashed border-stone-400 bg-[#fffdf8] p-10 text-center">
          <h3 className="font-serif text-2xl font-bold text-stone-950">Rien ne correspond à votre recherche.</h3>
          <p className="text-sm leading-6 text-stone-600">Essayez un autre mot, ou demandez-moi un dessin fait pour vous.</p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={reset}
              className="h-11 rounded-full border-2 border-stone-900 px-5 text-sm font-semibold text-stone-900 transition hover:bg-white"
            >
              Réinitialiser
            </button>
            <Link
              href="/commande"
              className="inline-flex h-11 items-center justify-center rounded-full bg-stone-950 px-5 text-sm font-semibold text-white shadow-[4px_4px_0_#d97745] hover:bg-stone-800"
            >
              Demander un dessin sur mesure
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => (
            <article key={product.id} className="group flex flex-col">
              <div
                className={`relative aspect-[4/5] overflow-hidden border-2 border-stone-900 bg-[#fffdf8] shadow-[5px_5px_0_#d8cfc0] transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[8px_8px_0_#d8cfc0] ${
                  product.inStock ? "" : "grayscale-[60%]"
                }`}
              >
                <MediaImage
                  src={product.imageUrl}
                  alt={product.name}
                  className="object-cover transition duration-700 group-hover:scale-[1.04]"
                />
                <span className="absolute left-3 top-3 rounded-full border border-stone-900 bg-[#fffdf8] px-3 py-1 text-xs font-semibold text-stone-800">
                  {product.category}
                </span>
                {product.inStock ? null : (
                  <span className="absolute right-3 top-3 -rotate-3 border-2 border-stone-900 bg-[#f5b04c] px-3 py-1 font-serif text-sm font-bold text-stone-950 shadow-[2px_2px_0_#292524]">
                    Épuisé
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-3 px-1 pt-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-serif text-xl font-bold leading-snug text-stone-950">{product.name}</h3>
                  <span className="shrink-0 font-semibold text-orange-800">{formatPrice(product.price)}</span>
                </div>
                <p className="line-clamp-2 text-sm leading-6 text-stone-600">{product.description}</p>

                <div className="mt-auto pt-1">
                  {product.inStock ? (
                    <button
                      type="button"
                      onClick={() => addItem(product)}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-stone-950 text-sm font-semibold text-white shadow-[4px_4px_0_#d97745] transition hover:bg-stone-800"
                    >
                      <ShoppingCart className="size-4" /> Ajouter au panier
                    </button>
                  ) : (
                    <Link
                      href="/commande"
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-stone-900 text-sm font-semibold text-stone-900 transition hover:bg-white"
                    >
                      Le commander sur mesure <ArrowUpRight className="size-4" />
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
