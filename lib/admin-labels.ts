import type { SelectOption } from "@/components/ui/select";
import type { OrderStatus } from "@/types/app";

export const supportOptions: SelectOption[] = [
  { label: "Papier classique", value: "PAPIER_CLASSIQUE" },
  { label: "Papier premium", value: "PAPIER_PREMIUM" },
  { label: "Toile", value: "TOILE" },
  { label: "Poster", value: "POSTER" },
  { label: "Version numérique HD", value: "NUMERIQUE_HD" },
];

export const formatOptions: SelectOption[] = [
  { label: "A5", value: "A5" },
  { label: "A4", value: "A4" },
  { label: "A3", value: "A3" },
  { label: "Sur mesure", value: "CUSTOM" },
];

export const statusOptions: Array<SelectOption & { value: OrderStatus }> = [
  { label: "En attente", value: "PENDING" },
  { label: "En cours de dessin", value: "IN_PROGRESS" },
  { label: "Validation client", value: "CLIENT_REVIEW" },
  { label: "Expédiée", value: "SHIPPED" },
  { label: "Terminée", value: "COMPLETED" },
];

export const statusLabel = (status: string) => statusOptions.find((item) => item.value === status)?.label ?? status;
export const supportLabel = (support: string) => supportOptions.find((item) => item.value === support)?.label ?? support;
