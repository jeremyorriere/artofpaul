"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminFetch, errorMessage } from "@/components/admin/admin-api";
import { Field, Panel } from "@/components/admin/panel";
import type { UserSummary } from "@/types/app";

const roleOptions = [
  { label: "Client", value: "CUSTOMER" },
  { label: "Administrateur", value: "ADMIN" },
];

interface TeamManagerProps {
  initialUsers: UserSummary[];
  currentUserId?: string;
}

export function TeamManager({ initialUsers, currentUserId }: Readonly<TeamManagerProps>) {
  const [users, setUsers] = useState(initialUsers);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "ADMIN" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [busy, setBusy] = useState(false);

  async function createUser(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);

    try {
      const created = await adminFetch<UserSummary>("/api/users", { method: "POST", body: form });
      setUsers((current) => [created, ...current]);
      setForm({ name: "", email: "", password: "", role: "ADMIN" });
      toast.success("Compte créé.");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function changeRole(id: string, role: string) {
    try {
      await adminFetch(`/api/users/${id}`, { method: "PATCH", body: { role } });
      setUsers((current) => current.map((user) => (user.id === id ? { ...user, role: role as UserSummary["role"] } : user)));
      toast.success("Rôle mis à jour.");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();

    try {
      await adminFetch("/api/account/password", { method: "POST", body: passwords });
      setPasswords({ currentPassword: "", newPassword: "" });
      toast.success("Mot de passe modifié.");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,26rem)_1fr]">
      <div className="space-y-8">
        <Panel title="Mon mot de passe" hint="À changer dès la première connexion.">
          <form className="space-y-4" onSubmit={changePassword}>
            <Field label="Mot de passe actuel" htmlFor="pw-current">
              <Input id="pw-current" type="password" autoComplete="current-password" required value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
            </Field>
            <Field label="Nouveau mot de passe" htmlFor="pw-new" hint="8 caractères minimum.">
              <Input id="pw-new" type="password" autoComplete="new-password" required minLength={8} value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
            </Field>
            <Button type="submit" className="w-full">Changer mon mot de passe</Button>
          </form>
        </Panel>

        <Panel title="Ajouter un compte" hint="Pour donner accès à l’admin à une autre personne.">
          <form className="space-y-4" onSubmit={createUser}>
            <Field label="Nom" htmlFor="user-name">
              <Input id="user-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <Field label="Email" htmlFor="user-email">
              <Input id="user-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <Field label="Mot de passe provisoire" htmlFor="user-password">
              <Input id="user-password" type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </Field>
            <Field label="Rôle" htmlFor="user-role">
              <Select id="user-role" value={form.role} options={roleOptions} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            </Field>
            <Button type="submit" className="w-full" disabled={busy}>Créer le compte</Button>
          </form>
        </Panel>
      </div>

      <Panel title={`Comptes (${users.length})`} hint="Un administrateur peut tout gérer : galerie, boutique, tarifs, commandes.">
        <ul className="space-y-3">
          {users.map((user) => (
            <li key={user.id} className="flex flex-col gap-3 rounded-2xl border-2 border-stone-900 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-stone-950">
                  {user.name}
                  {user.id === currentUserId ? " (vous)" : ""}
                </p>
                <p className="text-sm text-stone-500">{user.email}</p>
              </div>
              <Select
                aria-label={`Rôle de ${user.name}`}
                className="h-10 w-48"
                value={user.role}
                options={roleOptions}
                disabled={user.id === currentUserId}
                onChange={(e) => changeRole(user.id, e.target.value)}
              />
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
