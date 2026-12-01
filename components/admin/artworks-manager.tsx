"use client";

import { useState } from "react";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { MediaImage } from "@/components/common/media-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { adminFetch, errorMessage } from "@/components/admin/admin-api";
import { ImageField } from "@/components/admin/image-field";
import { Field, Panel, Toggle } from "@/components/admin/panel";
import type { ArtworkCard } from "@/types/app";

interface ArtworksManagerProps {
  initialArtworks: ArtworkCard[];
  categories: string[];
  uploadEnabled: boolean;
}

const emptyForm = { title: "", category: "", imageUrl: "", description: "", tags: "", featured: false };

export function ArtworksManager({ initialArtworks, categories, uploadEnabled }: Readonly<ArtworksManagerProps>) {
  const [items, setItems] = useState(initialArtworks);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);

  const knownCategories = Array.from(new Set([...categories, ...items.map((item) => item.category)])).sort();

  function startNew() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function startEdit(item: ArtworkCard) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      category: item.category,
      imageUrl: item.imageUrl,
      description: item.description ?? "",
      tags: item.tags.join(", "),
      featured: Boolean(item.featured),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);

    const payload = {
      ...form,
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim().replace(/^#/, ""))
        .filter(Boolean),
    };

    try {
      if (editingId) {
        const updated = await adminFetch<ArtworkCard>(`/api/gallery-images/${editingId}`, { method: "PATCH", body: payload });
        setItems((current) => current.map((item) => (item.id === editingId ? updated : item)));
        toast.success("Dessin mis à jour — visible dans la galerie.");
      } else {
        const created = await adminFetch<ArtworkCard>("/api/gallery-images", { method: "POST", body: payload });
        setItems((current) => [created, ...current]);
        toast.success("Dessin publié dans la galerie.");
      }
      startNew();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: ArtworkCard) {
    if (!window.confirm(`Supprimer « ${item.title} » de la galerie ?`)) return;

    try {
      await adminFetch(`/api/gallery-images/${item.id}`, { method: "DELETE" });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editingId === item.id) startNew();
      toast.success("Dessin supprimé.");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,26rem)_1fr]">
      <Panel
        title={editingId ? "Modifier le dessin" : "Ajouter un dessin"}
        hint="Il apparaît tout de suite dans la galerie du site."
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
          <Field label="Image" htmlFor="artwork-image">
            <ImageField
              id="artwork-image"
              value={form.imageUrl}
              onChange={(imageUrl) => setForm((current) => ({ ...current, imageUrl }))}
              uploadEnabled={uploadEnabled}
            />
          </Field>
          <Field label="Titre" htmlFor="artwork-title">
            <Input id="artwork-title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="Chapitre (catégorie)" htmlFor="artwork-category" hint="Choisissez un chapitre existant ou tapez-en un nouveau.">
            <Input
              id="artwork-category"
              required
              list="artwork-categories"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <datalist id="artwork-categories">
              {knownCategories.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </Field>
          <Field label="Petit mot sur le dessin" htmlFor="artwork-description" hint="Affiché dans la visionneuse (optionnel).">
            <Textarea
              id="artwork-description"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </Field>
          <Field label="Tags" htmlFor="artwork-tags" hint="Séparés par des virgules.">
            <Input id="artwork-tags" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="encre, portrait, couleur" />
          </Field>
          <Toggle checked={form.featured} onChange={(featured) => setForm({ ...form, featured })} label="Coup de cœur de l’artiste" />
          <Button type="submit" className="w-full" disabled={busy || !form.imageUrl}>
            {busy ? "Enregistrement…" : editingId ? "Enregistrer les changements" : "Publier dans la galerie"}
          </Button>
        </form>
      </Panel>

      <Panel title={`Galerie (${items.length})`} hint="Cliquez sur « Modifier » pour changer un dessin, ou sur la corbeille pour le retirer.">
        {items.length === 0 ? (
          <p className="rounded-2xl bg-stone-100 p-6 text-center text-stone-600">Aucun dessin pour l’instant. Ajoutez le premier !</p>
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
                  <MediaImage src={item.imageUrl} alt={item.title} className="object-cover" />
                  {item.featured ? (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full border-2 border-stone-900 bg-[#f5b04c] px-2 py-0.5 text-xs font-semibold">
                      <Star className="size-3 fill-current" /> Coup de cœur
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col gap-3 p-3">
                  <div>
                    <p className="font-medium text-stone-950">{item.title}</p>
                    <p className="text-sm text-stone-500">{item.category}</p>
                  </div>
                  <div className="mt-auto flex gap-2">
                    <Button type="button" variant="secondary" size="sm" className="flex-1" onClick={() => startEdit(item)}>
                      <Pencil className="mr-1 size-3.5" /> Modifier
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="size-9" aria-label={`Supprimer ${item.title}`} onClick={() => remove(item)}>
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
