import { prisma, withPrismaFallback } from "@/lib/db";
import { pricingRules } from "@/lib/demo-data";
import type { PricingRuleInput } from "@/schemas/admin";
import type { PricingRuleRecord } from "@/types/app";

type PricingRuleDbRecord = {
  id: string;
  name: string;
  format: string;
  support: string;
  basePrice: number | string;
  extraPersonPrice: number | string;
  rushFee: number | string;
  active: boolean;
};

function toRecord(record: PricingRuleDbRecord): PricingRuleRecord {
  return {
    id: record.id,
    name: record.name,
    format: record.format as PricingRuleRecord["format"],
    support: record.support as PricingRuleRecord["support"],
    basePrice: Number(record.basePrice),
    extraPersonPrice: Number(record.extraPersonPrice),
    rushFee: Number(record.rushFee),
    active: record.active,
  };
}

export class PricingRepository {
  async listRules(options: { includeInactive?: boolean } = {}): Promise<PricingRuleRecord[]> {
    return withPrismaFallback(
      async () => {
        const records = (await prisma!.pricingRule.findMany({
          where: options.includeInactive ? undefined : { active: true },
          orderBy: { createdAt: "desc" },
        })) as PricingRuleDbRecord[];

        return records.map(toRecord);
      },
      () => pricingRules,
    );
  }

  async createRule(data: PricingRuleInput): Promise<PricingRuleRecord> {
    return withPrismaFallback(
      async () => toRecord((await prisma!.pricingRule.create({ data })) as PricingRuleDbRecord),
      () => ({ id: crypto.randomUUID(), ...data }),
    );
  }

  async updateRule(id: string, data: PricingRuleInput): Promise<PricingRuleRecord> {
    return withPrismaFallback(
      async () => toRecord((await prisma!.pricingRule.update({ where: { id }, data })) as PricingRuleDbRecord),
      () => ({ id, ...data }),
    );
  }

  async deleteRule(id: string): Promise<boolean> {
    return withPrismaFallback(
      async () => !!(await prisma!.pricingRule.delete({ where: { id } })),
      () => true,
    );
  }
}
