"use client";

import { useState, type ReactNode } from "react";
import { AlertTriangle, BarChart3, Brush, ShoppingBag, Tag, Users2, Package } from "lucide-react";
import { ArtworksManager } from "@/components/admin/artworks-manager";
import { OrdersManager } from "@/components/admin/orders-manager";
import { PricingManager } from "@/components/admin/pricing-manager";
import { ProductsManager } from "@/components/admin/products-manager";
import { TeamManager } from "@/components/admin/team-manager";
import { cn } from "@/lib/utils";
import type { AdminOrder, ArtworkCard, PricingRuleRecord, ProductCard, UserSummary } from "@/types/app";

const tabs = [
  { id: "overview", label: "Aperçu", icon: BarChart3 },
  { id: "orders", label: "Commandes", icon: Package },
  { id: "gallery", label: "Galerie", icon: Brush },
  { id: "shop", label: "Boutique", icon: ShoppingBag },
  { id: "pricing", label: "Tarifs", icon: Tag },
  { id: "team", label: "Comptes", icon: Users2 },
] as const;

type TabId = (typeof tabs)[number]["id"];

interface AdminConsoleProps {
  overview: ReactNode;
  initialTab?: string;
  demoMode: boolean;
  uploadEnabled: boolean;
  currentUserId?: string;
  orders: AdminOrder[];
  artworks: ArtworkCard[];
  products: ProductCard[];
  pricing: PricingRuleRecord[];
  users: UserSummary[];
  galleryCategories: string[];
  shopCategories: string[];
}

export function AdminConsole(props: Readonly<AdminConsoleProps>) {
  const [tab, setTab] = useState<TabId>(tabs.some((item) => item.id === props.initialTab) ? (props.initialTab as TabId) : "overview");
  const toProcess = props.orders.filter((order) => order.status === "PENDING").length;

  function select(next: TabId) {
    setTab(next);
    window.history.replaceState(null, "", next === "overview" ? "/admin" : `/admin?tab=${next}`);
  }

  return (
    <div className="space-y-8">
      {props.demoMode ? (
        <div className="flex items-start gap-3 rounded-2xl border-2 border-stone-900 bg-[#f5b04c]/30 p-4 text-sm text-stone-900">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <p>
            <strong>Mode démonstration :</strong> la base de données n’est pas connectée, donc rien n’est enregistré
            durablement. Renseignez <code>DATABASE_URL</code> pour que vos modifications soient conservées.
          </p>
        </div>
      ) : null}

      <nav aria-label="Sections de l’administration" className="flex flex-wrap gap-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={tab === id ? "page" : undefined}
            onClick={() => select(id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border-2 border-stone-900 px-4 py-2 text-sm font-semibold transition",
              tab === id
                ? "bg-stone-950 text-white shadow-[3px_3px_0_#d97745]"
                : "bg-[#fffdf8] text-stone-900 shadow-[3px_3px_0_#d8cfc0] hover:-translate-y-0.5",
            )}
          >
            <Icon className="size-4" />
            {label}
            {id === "orders" && toProcess > 0 ? (
              <span className="rounded-full bg-orange-600 px-2 text-xs text-white">{toProcess}</span>
            ) : null}
          </button>
        ))}
      </nav>

      <div hidden={tab !== "overview"}>{props.overview}</div>
      <div hidden={tab !== "orders"}>
        <OrdersManager initialOrders={props.orders} />
      </div>
      <div hidden={tab !== "gallery"}>
        <ArtworksManager initialArtworks={props.artworks} categories={props.galleryCategories} uploadEnabled={props.uploadEnabled} />
      </div>
      <div hidden={tab !== "shop"}>
        <ProductsManager initialProducts={props.products} categories={props.shopCategories} uploadEnabled={props.uploadEnabled} />
      </div>
      <div hidden={tab !== "pricing"}>
        <PricingManager initialRules={props.pricing} />
      </div>
      <div hidden={tab !== "team"}>
        <TeamManager initialUsers={props.users} currentUserId={props.currentUserId} />
      </div>
    </div>
  );
}
