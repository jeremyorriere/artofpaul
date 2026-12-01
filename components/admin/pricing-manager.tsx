"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminFetch, errorMessage } from "@/components/admin/admin-api";
import { Field, Panel, Toggle } from "@/components/admin/panel";
import { formatOptions, supportLabel, supportOptions } from "@/lib/admin-labels";
import { formatPrice } from "@/lib/utils";
import type { PricingRuleRecord } from "@/types/app";

const emptyForm = {
  name: "",
  format: "A4",
  support: "PAPIER_PREMIUM",
  basePrice: "",
  extraPersonPrice: "",
  rushFee: "",
  active: true,
};

export function PricingManager({ initialRules }: Readonly<{ initialRules: PricingRuleRecord[] }>) {
  const [rules, setRules] = useState(initialRules);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);

  function startNew() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function startEdit(rule: PricingRuleRecord) {
    setEditingId(rule.id);
    setForm({
      name: rule.name,
      format: rule.format,
      support: rule.support,
      basePrice: String(rule.basePrice),
      extraPersonPrice: String(rule.extraPersonPrice),
      rushFee: String(rule.rushFee),
      active: rule.active ?? true,
    });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);

    try {
      if (editingId) {
        const updated = await adminFetch<PricingRuleRecord>(`/api/pricing-rules/${editingId}`, { method: "PATCH", body: form });
        setRules((current) => current.map((rule) => (rule.id === editingId ? updated : rule)));
        toast.success("Tarif mis à jour.");
      } else {
        const created = await adminFetch<PricingRuleRecord>("/api/pricing-rules", { method: "POST", body: form });
        setRules((current) => [created, ...current]);
        toast.success("Tarif ajouté.");
      }
      startNew();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function remove(rule: PricingRuleRecord) {
    if (!window.confirm(`Supprimer le tarif « ${rule.name} » ?`)) return;

    try {
      await adminFetch(`/api/pricing-rules/${rule.id}`, { method: "DELETE" });
      setRules((current) => current.filter((entry) => entry.id !== rule.id));
      if (editingId === rule.id) startNew();
      toast.success("Tarif supprimé.");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,26rem)_1fr]">
      <Panel
        title={editingId ? "Modifier le tarif" : "Nouveau tarif"}
        hint="Utilisés pour calculer le devis des dessins sur mesure."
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
          <Field label="Nom" htmlFor="rule-name">
            <Input id="rule-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Portrait A4 premium" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Format" htmlFor="rule-format">
              <Select id="rule-format" value={form.format} options={formatOptions} onChange={(e) => setForm({ ...form, format: e.target.value })} />
            </Field>
            <Field label="Support" htmlFor="rule-support">
              <Select id="rule-support" value={form.support} options={supportOptions} onChange={(e) => setForm({ ...form, support: e.target.value })} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Prix de base (€)" htmlFor="rule-base">
              <Input id="rule-base" required type="number" min={0} value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: e.target.value })} />
            </Field>
            <Field label="+ par personne" htmlFor="rule-extra">
              <Input id="rule-extra" required type="number" min={0} value={form.extraPersonPrice} onChange={(e) => setForm({ ...form, extraPersonPrice: e.target.value })} />
            </Field>
            <Field label="Option express" htmlFor="rule-rush">
              <Input id="rule-rush" required type="number" min={0} value={form.rushFee} onChange={(e) => setForm({ ...form, rushFee: e.target.value })} />
            </Field>
          </div>
          <Toggle checked={form.active} onChange={(active) => setForm({ ...form, active })} label="Tarif actif" />
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Enregistrement…" : editingId ? "Enregistrer" : "Créer le tarif"}
          </Button>
        </form>
      </Panel>

      <Panel title={`Tarifs (${rules.length})`}>
        {rules.length === 0 ? (
          <p className="rounded-2xl bg-stone-100 p-6 text-center text-stone-600">Aucun tarif défini.</p>
        ) : (
          <ul className="space-y-3">
            {rules.map((rule) => (
              <li
                key={rule.id}
                className={`flex flex-col gap-3 rounded-2xl border-2 bg-white p-4 sm:flex-row sm:items-center sm:justify-between ${
                  editingId === rule.id ? "border-orange-600" : "border-stone-900"
                }`}
              >
                <div>
                  <p className="flex items-center gap-2 font-medium text-stone-950">
                    {rule.name}
                    {rule.active === false ? <Badge variant="secondary">Inactif</Badge> : null}
                  </p>
                  <p className="text-sm text-stone-500">
                    {rule.format} · {supportLabel(rule.support)}
                  </p>
                  <p className="text-sm text-stone-600">
                    {formatPrice(rule.basePrice)} + {formatPrice(rule.extraPersonPrice)}/pers. · express {formatPrice(rule.rushFee)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={() => startEdit(rule)}>
                    <Pencil className="mr-1 size-3.5" /> Modifier
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="size-9" aria-label={`Supprimer ${rule.name}`} onClick={() => remove(rule)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
