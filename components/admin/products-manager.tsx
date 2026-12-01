"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { MediaImage } from "@/components/common/media-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { adminFetch, errorMessage } from "@/components/admin/admin-api";
import { ImageField } from "@/components/admin/image-field";
import { Field, Panel, Toggle } from "@/components/admin/panel";
import { supportLabel, supportOptions } from "@/lib/admin-labels";
import { formatPrice } from "@/lib/utils";
import type { ProductCard } from "@/types/app";

interface ProductsManagerProps {
  initialProducts: ProductCard[];
  categories: string[];
  uploadEnabled: boolean;
}

const emptyForm = {
  name: "",
  description: "",
  category: "",
  imageUrl: "",
  price: "",
  support: "PAPIER_PREMIUM",
  active: true,
};

export function ProductsManager({ initialProducts, categories, uploadEnabled }: Readonly<ProductsManagerProps>) {
  const [items, setItems] = useState(initialProducts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);

  const knownCategories = Array.from(new Set([...categories, ...items.map((item) => item.category)])).sort();

  function startNew() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function startEdit(item: ProductCard) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description,
      category: item.category,
      imageUrl: item.imageUrl,
      price: String(item.price),
      support: item.support,
      active: item.inStock,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);

    try {
      if (editingId) {
        const updated = await adminFetch<ProductCard>(`/api/products/${editingId}`, { method: "PATCH", body: form });
        setItems((current) => current.map((item) => (item.id === editingId ? updated : item)));
        toast.success("Produit mis à jour — visible dans la boutique.");
      } else {
        const created = await adminFetch<ProductCard>("/api/products", { method: "POST", body: form });
        setItems((current) => [created, ...current]);
        toast.success("Produit mis en vente dans la boutique.");
      }
      startNew();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function toggleStock(item: ProductCard) {
    try {
      const updated = await adminFetch<ProductCard>(`/api/products/${item.id}`, {
        method: "PATCH",
        body: {
          name: item.name,
          description: item.description,
          category: item.category,
          imageUrl: item.imageUrl,
          price: item.price,
          support: item.support,
          active: !item.inStock,
        },
      });
      setItems((current) => current.map((entry) => (entry.id === item.id ? updated : entry)));
      toast.success(updated.inStock ? "Remis en vente." : "Marqué « épuisé ».");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  async function remove(item: ProductCard) {
    if (!window.confirm(`Supprimer « ${item.name} » de la boutique ?`)) return;

    try {
      await adminFetch(`/api/products/${item.id}`, { method: "DELETE" });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editingId === item.id) startNew();
      toast.success("Produit supprimé.");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,26rem)_1fr]">
      <Panel
        title={editingId ? "Modifier le produit" : "Ajouter un produit"}
        hint="Il apparaît tout de suite dans la boutique."
        action={
          editingId ? (
            <Button type="button" variant="secondary" size="sm" onClick={startNew}>
              <Plus className="mr-1 size-4" /> Nouveau
            </Button>
          ) : null
        }
        className="h-fit xl:sticky xl:top-24"
      >
        <form className="space-y-5" onSubmit={submit}>
          <Field label="Photo du produit" htmlFor="product-image">
            <ImageField
              id="product-image"
              value={form.imageUrl}
              onChange={(imageUrl) => setForm((current) => ({ ...current, imageUrl }))}
              uploadEnabled={uploadEnabled}
            />
          </Field>
          <Field label="Nom" htmlFor="product-name">
            <Input id="product-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Description" htmlFor="product-description">
            <Textarea id="product-description" required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Prix (€)" htmlFor="product-price">
              <Input id="product-price" required type="number" min={0} step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </Field>
            <Field label="Support" htmlFor="product-support">
              <Select id="product-support" value={form.support} options={supportOptions} onChange={(e) => setForm({ ...form, support: e.target.value })} />
            </Field>
          </div>
          <Field label="Rayon (catégorie)" htmlFor="product-category" hint="Choisissez un rayon existant ou tapez-en un nouveau.">
            <Input id="product-category" required list="product-categories" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <datalist id="product-categories">
              {knownCategories.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </Field>
          <Toggle checked={form.active} onChange={(active) => setForm({ ...form, active })} label="Disponible à la vente" />
          <Button type="submit" className="w-full" disabled={busy || !form.imageUrl}>
            {busy ? "Enregistrement…" : editingId ? "Enregistrer les changements" : "Mettre en vente"}
          </Button>
        </form>
      </Panel>

      <Panel title={`Boutique (${items.length})`} hint="Un produit « épuisé » reste visible, avec un bouton pour le commander sur mesure.">
        {items.length === 0 ? (
          <p className="rounded-2xl bg-stone-100 p-6 text-center text-stone-600">Aucun produit pour l’instant.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {items.map((item) => (
              <li
                key={item.id}
                className={`flex flex-col overflow-hidden rounded-2xl border-2 bg-white ${
                  editingId === item.id ? "border-orange-600" : "border-stone-900"
                }`}
              >
                <div className="relative aspect-[4/3] bg-stone-100">
                  <MediaImage src={item.imageUrl} alt={item.name} className="object-cover" />
                  {!item.inStock ? (
                    <span className="absolute left-2 top-2 rounded-full border-2 border-stone-900 bg-white px-2 py-0.5 text-xs font-semibold">
                      Épuisé
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col gap-3 p-3">
                  <div>
                    <p className="font-medium text-stone-950">{item.name}</p>
                    <p className="text-sm text-stone-500">
                      {formatPrice(item.price)} · {supportLabel(item.support)} · {item.category}
                    </p>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <Button type="button" variant="secondary" size="sm" className="flex-1" onClick={() => startEdit(item)}>
                      <Pencil className="mr-1 size-3.5" /> Modifier
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => toggleStock(item)}>
                      {item.inStock ? "Épuisé ?" : "Remettre en vente"}
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="size-9" aria-label={`Supprimer ${item.name}`} onClick={() => remove(item)}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
