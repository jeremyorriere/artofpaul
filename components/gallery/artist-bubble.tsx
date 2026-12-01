import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ArtistBubbleProps {
  children: ReactNode;
  className?: string;
  size?: "sm" | "lg";
}

export function ArtistBubble({ children, className, size = "sm" }: Readonly<ArtistBubbleProps>) {
  const large = size === "lg";

  return (
    <div className={cn("flex items-end gap-3", className)}>
      <span className="shrink-0 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[3px]">
        <span
          className={cn(
            "relative block overflow-hidden rounded-full border-2 border-[#fffdf8] bg-[#f5b04c]",
            large ? "size-20 sm:size-28" : "size-14 sm:size-16",
          )}
        >
          <Image
            src="/images/profil.jpg"
            alt="Paul, l’auteur des dessins"
            fill
            sizes={large ? "112px" : "64px"}
            className="object-cover"
          />
        </span>
      </span>
      <div
        className={cn(
          "relative mb-3 rounded-2xl border-2 border-stone-900 bg-[#fffdf8] font-serif leading-tight text-stone-950 shadow-[3px_3px_0_#292524]",
          large
            ? "max-w-[14rem] px-4 py-2.5 text-xl sm:max-w-xs sm:px-5 sm:py-3.5 sm:text-3xl"
            : "max-w-[9.5rem] px-3.5 py-2 text-base sm:max-w-[10.5rem] sm:px-4 sm:py-2.5 sm:text-lg",
        )}
      >
        {children}
        <span
          aria-hidden="true"
          className="absolute -left-[9px] bottom-3 size-4 rotate-45 border-b-2 border-l-2 border-stone-900 bg-[#fffdf8]"
        />
      </div>
    </div>
  );
}
