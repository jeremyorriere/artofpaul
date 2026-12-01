import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { BarChart3, ExternalLink, PackageSearch } from "lucide-react";
import Link from "next/link";
import { AdminConsole } from "@/components/admin/admin-console";
import { Container } from "@/components/layout/container";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { StatsGrid } from "@/components/dashboard/stats-grid";
import { authOptions } from "@/lib/auth";
import { env, integrations } from "@/lib/env";
import { getDashboardData } from "@/services/dashboard.service";
import { getGalleryData } from "@/services/gallery.service";
import { getShopData } from "@/services/shop.service";

export const metadata: Metadata = {
  title: "Administration",
  description: "Gérer la galerie, la boutique, les tarifs et les commandes.",
};

export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const session = await getServerSession(authOptions);

  if (session?.user?.role !== "ADMIN") {
    redirect("/sign-in");
  }

  const [dashboard, gallery, shop, params] = await Promise.all([
    getDashboardData(),
    getGalleryData(),
    getShopData(),
    searchParams,
  ]);

  const overview = (
    <div className="space-y-8">
      <StatsGrid metrics={dashboard.metrics} />
      <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <BarChart3 className="size-5" /> Ventes des 6 derniers mois
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart data={dashboard.series} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <PackageSearch className="size-5" /> Top ventes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {dashboard.topProducts.length === 0 ? (
              <p className="text-sm text-stone-500">Pas encore de vente.</p>
            ) : (
              dashboard.topProducts.map((product) => (
                <div key={product.name} className="flex items-center justify-between rounded-2xl bg-stone-50 px-4 py-3 text-sm">
                  <span className="font-medium text-stone-900">{product.name}</span>
                  <span className="text-stone-500">{product.sales} ventes</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <Container className="space-y-8 py-12 lg:py-16">
      <div className="flex flex-col gap-4 rounded-3xl border-2 border-stone-900 bg-[#fffdf8] p-6 shadow-[5px_5px_0_#d8cfc0] sm:p-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-stone-500">Atelier · administration</p>
          <h1 className="mt-2 font-serif text-4xl text-stone-950">Bonjour {session.user.name?.split(" ")[0] ?? ""} 👋</h1>
          <p className="mt-2 max-w-xl text-stone-600">
            Ici, vous gérez tout seul ce que vous présentez et ce que vous vendez : vos dessins, la boutique, vos tarifs et vos commandes.
          </p>
        </div>
        <Link
          href="/galerie"
          target="_blank"
          className="inline-flex items-center gap-2 self-start rounded-full border-2 border-stone-900 bg-white px-5 py-2.5 text-sm font-semibold shadow-[3px_3px_0_#d97745] transition hover:-translate-y-0.5"
        >
          Voir le site <ExternalLink className="size-4" />
        </Link>
      </div>

      <AdminConsole
        overview={overview}
        initialTab={params.tab}
        demoMode={!integrations.databaseEnabled}
        uploadEnabled={Boolean(env.uploadThingToken)}
        currentUserId={session.user.id}
        orders={dashboard.orders}
        artworks={gallery.artworks}
        products={shop.products}
        pricing={dashboard.pricing}
        users={dashboard.users}
        galleryCategories={gallery.categories.map((category) => category.name)}
        shopCategories={shop.categories}
      />
    </Container>
  );
}
