import { Sparkle } from "@/components/gallery/doodles";

interface GalleryMarqueeProps {
  words: string[];
}

export function GalleryMarquee({ words }: Readonly<GalleryMarqueeProps>) {
  const group = (
    <div className="flex shrink-0 items-center">
      {words.map((word, index) => (
        <div key={`${word}-${index}`} className="flex items-center whitespace-nowrap">
          <span className="px-6 font-serif text-2xl uppercase tracking-wide sm:px-8 sm:text-3xl">{word}</span>
          <Sparkle className="size-5 text-[#f5b04c]" />
        </div>
      ))}
    </div>
  );

  return (
    <div
      aria-hidden="true"
      className="relative z-10 -mt-4 -rotate-1 overflow-hidden border-y-[3px] border-stone-950 bg-stone-950 py-3 text-[#fffdf8] shadow-[0_6px_0_#d8cfc0]"
    >
      <div className="animate-marquee flex w-max">
        {group}
        {group}
      </div>
    </div>
  );
}
