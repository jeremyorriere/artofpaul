import { Brush, Gem, Mountain, PawPrint, Smile, Zap, type LucideIcon } from "lucide-react";
import { slugify } from "@/lib/utils";
import type { CustomOrderPayload } from "@/types/app";

export interface Universe {
  chapter: string;
  tagline: string;
  note: string;
  accent: string;
  icon: LucideIcon;
  drawingType: CustomOrderPayload["drawingType"];
}

const universes: Record<string, Universe> = {
  portrait: {
    chapter: "Visages",
    tagline: "Des regards, des souvenirs, des gens qu’on aime.",
    note: "Un visage, c’est déjà une histoire. Je cherche le détail qui fait que c’est eux, et personne d’autre.",
    accent: "#f5b04c",
    icon: Smile,
    drawingType: "Portrait",
  },
  animal: {
    chapter: "Bestiaire",
    tagline: "Des compagnons à poils, à plumes et à moustaches.",
    note: "Poils, plumes, moustaches\u00A0: je m’attarde sur le regard, c’est là que la personnalité se cache.",
    accent: "#d97745",
    icon: PawPrint,
    drawingType: "Animal",
  },
  paysage: {
    chapter: "Ailleurs",
    tagline: "Des lieux où l’on aimerait se perdre un après-midi.",
    note: "Un endroit, une lumière, une heure de la journée. J’essaie d’y faire entrer l’ambiance, pas seulement le décor.",
    accent: "#8fc3e3",
    icon: Mountain,
    drawingType: "Paysage",
  },
  manga: {
    chapter: "Encre & néon",
    tagline: "Des héros, du mouvement et de la nuit qui brille.",
    note: "De l’encre, du mouvement et un peu de néon\u00A0: le terrain de jeu où mon trait se lâche le plus.",
    accent: "#e9a3c2",
    icon: Zap,
    drawingType: "Manga",
  },
  "edition-limitee": {
    chapter: "Pièces rares",
    tagline: "Des séries courtes, signées, à garder précieusement.",
    note: "Une série courte, numérotée et signée. Quand elle est partie, elle est partie.",
    accent: "#a9c78a",
    icon: Gem,
    drawingType: "Autre",
  },
};

const fallbackAccents = ["#f5b04c", "#8fc3e3", "#e9a3c2", "#a9c78a", "#d97745"];

export function getUniverse(categoryName: string, index = 0): Universe {
  const known = universes[slugify(categoryName)];
  if (known) return known;

  return {
    chapter: categoryName,
    tagline: "Une série de dessins à découvrir.",
    note: "Un dessin de l’atelier, imaginé et fait à la main.",
    accent: fallbackAccents[index % fallbackAccents.length],
    icon: Brush,
    drawingType: "Autre",
  };
}
