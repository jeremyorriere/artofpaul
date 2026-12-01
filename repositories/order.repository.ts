import { prisma, withPrismaFallback } from "@/lib/db";
import { dashboardMetrics, dashboardSeries, orders } from "@/lib/demo-data";
import { calculateCustomOrderPrice } from "@/lib/price";
import { generateOrderNumber, formatPrice } from "@/lib/utils";
import type {
  AdminOrder,
  CustomOrderPayload,
  DashboardMetric,
  DashboardSeriesPoint,
  OrderSummary,
  PricingRuleRecord,
} from "@/types/app";

const drawingTypeMap = {
  Portrait: "PORTRAIT",
  Animal: "ANIMAL",
  Paysage: "PAYSAGE",
  Manga: "MANGA",
  Autre: "AUTRE",
} as const;

type OrderItemRecord = {
  name: string;
  quantity: number;
  unitPrice: number | string;
};

type OrderRecord = {
  id: string;
  number: string;
  total: number | string;
  status: string;
  createdAt: Date;
  estimatedDelivery?: Date | null;
  items: OrderItemRecord[];
};

type AdminOrderRecord = OrderRecord & {
  notes: string | null;
  customer: { name: string; email: string } | null;
  customOrder: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
    shippingAddress: string | null;
    description: string;
    referenceImages: string[];
    desiredDate: Date | null;
  } | null;
};

type ProductSalesRecord = {
  name: string;
  _sum: {
    quantity: number | null;
  };
};

export class OrderRepository {
  async listOrdersForUser(userEmail?: string): Promise<OrderSummary[]> {
    if (!userEmail) return orders;

    return withPrismaFallback(
      async () => {
        const records = (await prisma!.order.findMany({
          where: { customer: { email: userEmail } },
          include: { items: true },
          orderBy: { createdAt: "desc" },
        })) as OrderRecord[];

        return records.map((record) => ({
          id: record.id,
          number: record.number,
          total: Number(record.total),
          status: record.status as OrderSummary["status"],
          createdAt: record.createdAt.toISOString(),
          deliveryDate: record.estimatedDelivery?.toISOString(),
          items: record.items.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            unitPrice: Number(item.unitPrice),
          })),
        }));
      },
      () => orders,
    );
  }

  async createCustomOrder(payload: CustomOrderPayload, rule?: PricingRuleRecord) {
    const total = calculateCustomOrderPrice(payload, rule);

    return withPrismaFallback(
      async () => {
        const customer = await prisma!.user.findUnique({ where: { email: payload.email } });

        const order = await prisma!.order.create({
          data: {
            number: generateOrderNumber(),
            total,
            status: "PENDING",
            notes: payload.description,
            estimatedDelivery: payload.desiredDate ? new Date(payload.desiredDate) : null,
            customerId: customer?.id,
            items: {
              create: [
                {
                  name: `${payload.drawingType} sur ${payload.support}`,
                  quantity: 1,
                  unitPrice: total,
                },
              ],
            },
            customOrder: {
              create: {
                firstName: payload.firstName,
                lastName: payload.lastName,
                email: payload.email,
                phone: payload.phone,
                drawingType: drawingTypeMap[payload.drawingType],
                format: payload.format,
                support: payload.support,
                peopleCount: payload.peopleCount,
                description: payload.description,
                referenceImages: payload.referenceImages,
                desiredDate: payload.desiredDate ? new Date(payload.desiredDate) : null,
                shippingAddress: payload.shippingAddress,
                totalPrice: total,
                status: "PENDING",
              },
            },
          },
        });

        return {
          id: order.id,
          number: order.number,
          total,
          status: order.status,
        };
      },
      () => ({
        id: crypto.randomUUID(),
        number: generateOrderNumber(),
        total,
        status: "PENDING",
      }),
    );
  }

  async listAllOrders(): Promise<AdminOrder[]> {
    return withPrismaFallback<AdminOrder[]>(
      async () => {
        const records = (await prisma!.order.findMany({
          include: { items: true, customOrder: true, customer: true },
          orderBy: { createdAt: "desc" },
        })) as AdminOrderRecord[];

        return records.map((record) => ({
          id: record.id,
          number: record.number,
          total: Number(record.total),
          status: record.status as OrderSummary["status"],
          createdAt: record.createdAt.toISOString(),
          deliveryDate: record.estimatedDelivery?.toISOString(),
          items: record.items.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            unitPrice: Number(item.unitPrice),
          })),
          kind: record.customOrder ? ("custom" as const) : ("shop" as const),
          customerName: record.customOrder
            ? `${record.customOrder.firstName} ${record.customOrder.lastName}`
            : record.customer?.name,
          customerEmail: record.customOrder?.email ?? record.customer?.email,
          phone: record.customOrder?.phone ?? undefined,
          shippingAddress: record.customOrder?.shippingAddress ?? undefined,
          description: record.customOrder?.description ?? record.notes ?? undefined,
          referenceImages: record.customOrder?.referenceImages ?? [],
          desiredDate: record.customOrder?.desiredDate?.toISOString(),
        }));
      },
      () => orders.map((order) => ({ ...order, kind: "shop" as const, referenceImages: [] })),
    );
  }

  async updateOrderStatus(id: string, status: OrderSummary["status"]): Promise<boolean> {
    return withPrismaFallback(
      async () => {
        await prisma!.order.update({ where: { id }, data: { status } });
        await prisma!.customOrder.updateMany({ where: { orderId: id }, data: { status } });
        return true;
      },
      () => true,
    );
  }

  async getDashboardData(): Promise<{
    metrics: DashboardMetric[];
    series: DashboardSeriesPoint[];
    topProducts: Array<{ name: string; sales: number }>;
  }> {
    return withPrismaFallback(
      async () => {
        const [orderRows, artworkCount, productCount, productSales] = await Promise.all([
          prisma!.order.findMany({ select: { total: true, status: true, createdAt: true } }) as Promise<
            Array<{ total: number | string; status: string; createdAt: Date }>
          >,
          prisma!.artwork.count() as Promise<number>,
          prisma!.product.count() as Promise<number>,
          prisma!.orderItem.groupBy({
            by: ["name"],
            _sum: { quantity: true },
            orderBy: { _sum: { quantity: "desc" } },
            take: 5,
          }) as Promise<ProductSalesRecord[]>,
        ]);

        const revenue = orderRows.reduce((sum, row) => sum + Number(row.total), 0);
        const toProcess = orderRows.filter((row) => row.status === "PENDING" || row.status === "IN_PROGRESS").length;

        const now = new Date();
        const series: DashboardSeriesPoint[] = Array.from({ length: 6 }, (_, offset) => {
          const monthDate = new Date(now.getFullYear(), now.getMonth() - (5 - offset), 1);
          const inMonth = orderRows.filter(
            (row) =>
              row.createdAt.getFullYear() === monthDate.getFullYear() &&
              row.createdAt.getMonth() === monthDate.getMonth(),
          );

          return {
            month: monthDate.toLocaleDateString("fr-FR", { month: "short" }).replace(".", ""),
            revenue: inMonth.reduce((sum, row) => sum + Number(row.total), 0),
            orders: inMonth.length,
          };
        });

        return {
          metrics: [
            { label: "Commandes", value: orderRows.length.toString(), delta: "Au total" },
            { label: "Chiffre d’affaires", value: formatPrice(revenue), delta: "Commandes cumulées" },
            { label: "À traiter", value: toProcess.toString(), delta: "En attente ou en cours" },
            { label: "En ligne", value: `${artworkCount} dessins · ${productCount} produits`, delta: "Galerie et boutique" },
          ],
          series,
          topProducts: productSales.map((item) => ({ name: item.name, sales: item._sum.quantity ?? 0 })),
        };
      },
      () => ({
        metrics: dashboardMetrics,
        series: dashboardSeries,
        topProducts: [
          { name: "Portrait signature A4", sales: 18 },
          { name: "Toile collector", sales: 11 },
          { name: "Pack numérique HD", sales: 9 },
        ],
      }),
    );
  }
}

