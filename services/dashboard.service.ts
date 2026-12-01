import { OrderRepository } from "@/repositories/order.repository";
import { PricingRepository } from "@/repositories/pricing.repository";
import { UserRepository } from "@/repositories/user.repository";

const orderRepository = new OrderRepository();
const pricingRepository = new PricingRepository();
const userRepository = new UserRepository();

export async function getDashboardData() {
  const [dashboard, pricing, users, orders] = await Promise.all([
    orderRepository.getDashboardData(),
    pricingRepository.listRules({ includeInactive: true }),
    userRepository.listUsers(),
    orderRepository.listAllOrders(),
  ]);

  return {
    ...dashboard,
    pricing,
    users,
    orders,
  };
}
