import { z } from "zod";

const imageSource = z
  .string()
  .trim()
  .min(1, "Ajoutez une image.")
  .refine((value) => value.startsWith("/") || /^https?:\/\//.test(value), "Lien d’image invalide.");

const tags = z.array(z.string().trim().min(1)).max(12).default([]);

const supports = ["PAPIER_CLASSIQUE", "PAPIER_PREMIUM", "TOILE", "POSTER", "NUMERIQUE_HD"] as const;
const formats = ["A5", "A4", "A3", "CUSTOM"] as const;
const orderStatuses = ["PENDING", "IN_PROGRESS", "CLIENT_REVIEW", "SHIPPED", "COMPLETED"] as const;

export const artworkInputSchema = z.object({
  title: z.string().trim().min(1, "Le titre est requis.").max(120),
  category: z.string().trim().min(1, "La catégorie est requise.").max(60),
  imageUrl: imageSource,
  description: z.string().trim().max(600).optional().default(""),
  tags,
  featured: z.boolean().optional().default(false),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(1, "Le nom est requis.").max(120),
  description: z.string().trim().min(1, "La description est requise.").max(800),
  category: z.string().trim().min(1, "La catégorie est requise.").max(60),
  imageUrl: imageSource,
  price: z.coerce.number().min(0, "Prix invalide.").max(100000),
  support: z.enum(supports),
  active: z.boolean().optional().default(true),
});

export const pricingRuleInputSchema = z.object({
  name: z.string().trim().min(1, "Le nom est requis.").max(120),
  format: z.enum(formats),
  support: z.enum(supports),
  basePrice: z.coerce.number().min(0).max(100000),
  extraPersonPrice: z.coerce.number().min(0).max(100000),
  rushFee: z.coerce.number().min(0).max(100000),
  active: z.boolean().optional().default(true),
});

export const orderStatusSchema = z.object({ status: z.enum(orderStatuses) });

export const userInputSchema = z.object({
  name: z.string().trim().min(1, "Le nom est requis.").max(80),
  email: z.string().trim().toLowerCase().email("Email invalide."),
  password: z.string().min(8, "8 caractères minimum.").max(100),
  role: z.enum(["ADMIN", "CUSTOMER"]).default("CUSTOMER"),
});

export const userRoleSchema = z.object({ role: z.enum(["ADMIN", "CUSTOMER"]) });

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Mot de passe actuel requis."),
  newPassword: z.string().min(8, "8 caractères minimum.").max(100),
});

export type ArtworkInput = z.infer<typeof artworkInputSchema>;
export type ProductInput = z.infer<typeof productInputSchema>;
export type PricingRuleInput = z.infer<typeof pricingRuleInputSchema>;
