"use client";

import { useState } from "react";
import { Button, CardHeader, Field, Icon, Select, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { PreferenceNotification } from "@/types/profil";

type Props = {
  langue: string;
  fuseau: string;
  formatDate: string;
  notifications: PreferenceNotification[];
};

const LANGUES = ["Français (Sénégal)", "Français (France)", "English (United Kingdom)"];
const FUSEAUX = ["GMT (Dakar, UTC+0)", "GMT (Abidjan, UTC+0)", "WAT (Douala, UTC+1)", "CET (Paris, UTC+1)"];
const FORMATS = ["JJ/MM/AAAA", "AAAA-MM-JJ"];

/** Interrupteur contrôlé compact, désactivable pour les notifications imposées. */
function Interrupteur({ actif, onChange, label, verrouille }: { actif: boolean; onChange: (v: boolean) => void; label: string; verrouille?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={actif}
      aria-label={label}
      disabled={verrouille}
      onClick={() => onChange(!actif)}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-60",
        actif ? "bg-primary-container" : "bg-surface-container-highest",
      )}
    >
      <span className={cn("absolute left-0.5 h-4 w-4 rounded-full bg-surface-container-lowest shadow-xs transition-transform", actif && "translate-x-4")} />
    </button>
  );
}

/** Préférences d'affichage et de notification. */
export function Preferences({ langue, fuseau, formatDate, notifications }: Props) {
  const toast = useToast();
  const [canaux, setCanaux] = useState(notifications);
  const basculer = (id: string, canal: "email" | "application", valeur: boolean) => setCanaux((l) => l.map((n) => (n.id === id ? { ...n, [canal]: valeur } : n)));

  return (
    <section id="preferences" className="scroll-mt-20 rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <CardHeader
        icon="tune"
        title="Préférences"
        subtitle="Langue, fuseau horaire et canaux de notification."
        actions={
          <Button size="sm" icon="check" onClick={() => toast({ title: "Préférences enregistrées" })}>
            Enregistrer
          </Button>
        }
      />
      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-3">
        <Field label="Langue de l'interface" htmlFor="pref-langue">
          <Select id="pref-langue" defaultValue={langue} options={LANGUES} />
        </Field>
        <Field label="Fuseau horaire" htmlFor="pref-fuseau">
          <Select id="pref-fuseau" defaultValue={fuseau} options={FUSEAUX} />
        </Field>
        <Field label="Format des dates" htmlFor="pref-date">
          <Select id="pref-date" defaultValue={formatDate} options={FORMATS} />
        </Field>
      </div>
      <div className="mt-space-xl overflow-hidden rounded-lg border border-line">
        <table className="w-full text-left text-body-sm">
          <thead>
            <tr className="bg-surface-container-low text-caption font-semibold tracking-wider text-on-surface-variant uppercase">
              <th scope="col" className="px-space-md py-space-sm">
                Notification
              </th>
              <th scope="col" className="w-24 px-space-md py-space-sm text-center">
                E-mail
              </th>
              <th scope="col" className="w-24 px-space-md py-space-sm text-center">
                Application
              </th>
            </tr>
          </thead>
          <tbody>
            {canaux.map((n) => (
              <tr key={n.id} className="border-t border-line">
                <td className="px-space-md py-space-md">
                  <p className="flex items-center gap-1 font-semibold text-on-surface">
                    {n.libelle}
                    {n.imposee && <Icon name="lock" size="xs" className="text-outline" title="Imposée par la politique du groupe" />}
                  </p>
                  <p className="text-mini text-on-surface-variant">{n.description}</p>
                </td>
                <td className="px-space-md py-space-md text-center">
                  <Interrupteur actif={n.email} verrouille={n.imposee} label={`${n.libelle} par e-mail`} onChange={(v) => basculer(n.id, "email", v)} />
                </td>
                <td className="px-space-md py-space-md text-center">
                  <Interrupteur actif={n.application} verrouille={n.imposee} label={`${n.libelle} dans l'application`} onChange={(v) => basculer(n.id, "application", v)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-space-sm flex items-center gap-1 text-mini text-on-surface-variant">
        <Icon name="lock" size="xs" />
        Les alertes réglementaires et les dépassements d&apos;appétence sont imposés par la politique de sécurité du groupe.
      </p>
    </section>
  );
}
