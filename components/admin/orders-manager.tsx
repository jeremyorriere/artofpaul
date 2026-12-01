"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminFetch, errorMessage } from "@/components/admin/admin-api";
import { Panel } from "@/components/admin/panel";
import { statusLabel, statusOptions } from "@/lib/admin-labels";
import { formatDate, formatPrice } from "@/lib/utils";
import type { AdminOrder, OrderStatus } from "@/types/app";

export function OrdersManager({ initialOrders }: Readonly<{ initialOrders: AdminOrder[] }>) {
  const [orders, setOrders] = useState(initialOrders);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("ALL");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (filter !== "ALL" && order.status !== filter) return false;
      if (!needle) return true;
      return [order.number, order.customerName, order.customerEmail].some((value) => value?.toLowerCase().includes(needle));
    });
  }, [orders, query, filter]);

  async function updateStatus(id: string, status: OrderStatus) {
    try {
      await adminFetch(`/api/orders/${id}`, { method: "PATCH", body: { status } });
      setOrders((current) => current.map((order) => (order.id === id ? { ...order, status } : order)));
      toast.success(`Statut : ${statusLabel(status)}`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <Panel title={`Commandes (${orders.length})`} hint="Les demandes de dessins sur mesure et les achats de la boutique.">
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_14rem]">
        <Input placeholder="Chercher par numéro, nom ou email" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          options={[{ label: "Tous les statuts", value: "ALL" }, ...statusOptions]}
        />
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl bg-stone-100 p-6 text-center text-stone-600">Aucune commande à afficher.</p>
      ) : (
        <ul className="space-y-4">
          {visible.map((order) => (
            <li key={order.id} className="rounded-2xl border-2 border-stone-900 bg-white p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-mono text-sm font-semibold text-stone-950">{order.number}</p>
                  <p className="text-sm text-stone-600">
                    {order.customerName ?? "Client"} · {formatDate(order.createdAt)} · {formatPrice(order.total)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="secondary">{order.kind === "custom" ? "Sur mesure" : "Boutique"}</Badge>
                  <Select
                    aria-label={`Statut de ${order.number}`}
                    className="h-10 w-48"
                    value={order.status}
                    options={statusOptions}
                    onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                  />
                </div>
              </div>

              <details className="group mt-3 text-sm">
                <summary className="cursor-pointer font-medium text-orange-700">Voir le détail</summary>
                <div className="mt-3 space-y-3 border-t border-stone-200 pt-3 text-stone-700">
                  <ul className="space-y-1">
                    {order.items.map((item) => (
                      <li key={item.name} className="flex justify-between gap-4">
                        <span>
                          {item.name} × {item.quantity}
                        </span>
                        <span>{formatPrice(item.quantity * item.unitPrice)}</span>
                      </li>
                    ))}
                  </ul>
                  {order.customerEmail ? (
                    <p>
                      <span className="font-medium">Contact :</span>{" "}
                      <a className="underline" href={`mailto:${order.customerEmail}`}>
                        {order.customerEmail}
                      </a>
                      {order.phone ? ` · ${order.phone}` : ""}
                    </p>
                  ) : null}
                  {order.shippingAddress ? (
                    <p>
                      <span className="font-medium">Livraison :</span> {order.shippingAddress}
                    </p>
                  ) : null}
                  {order.desiredDate ? (
                    <p>
                      <span className="font-medium">Souhaité pour le :</span> {formatDate(order.desiredDate)}
                    </p>
                  ) : null}
                  {order.description ? (
                    <p className="whitespace-pre-line rounded-xl bg-stone-100 p-3">{order.description}</p>
                  ) : null}
                  {order.referenceImages.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {order.referenceImages.map((url) => (
                        <a key={url} href={url} target="_blank" rel="noreferrer" className="underline">
                          Photo de référence
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
