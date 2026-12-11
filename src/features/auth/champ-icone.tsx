"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";

const CHAMP =
  "h-13 [@media(max-height:800px)]:h-11 w-full rounded-full border border-line bg-surface-container-lowest pl-[3.625rem] text-body-md text-on-surface shadow-hairline transition-shadow outline-none placeholder:text-on-surface-variant/70 focus:border-secondary focus:ring-4 focus:ring-secondary/15";

/** Libellé visible, pastille d'icône à gauche du champ et indice facultatif dessous. */
function Cadre({ id, label, icone, indice, children }: { id: string; label: string; icone: string; indice?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-space-sm [@media(max-height:800px)]:gap-1.5">
      <label htmlFor={id} className="text-label-md font-semibold text-on-surface">
        {label}
      </label>
      <span className="relative flex">
        <span aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 flex h-10 w-10 [@media(max-height:800px)]:h-8 [@media(max-height:800px)]:w-8 items-center justify-center rounded-xl bg-forest-tint text-secondary">
          <Icon name={icone} size="md" />
        </span>
        {children}
      </span>
      {indice && (
        <p id={`${id}-indice`} className="text-caption text-on-surface-variant">
          {indice}
        </p>
      )}
    </div>
  );
}

type Props = Omit<ComponentProps<"input">, "id"> & { id: string; label: string; icone: string; indice?: string };

/** Champ des pages d'authentification : libellé visible, icône dans une pastille, œil pour un mot de passe. */
export function ChampIcone({ id, label, icone, indice, type = "text", className, ...rest }: Props) {
  const t = useT();
  const [visible, setVisible] = useState(false);
  const motDePasse = type === "password";
  return (
    <Cadre id={id} label={label} icone={icone} indice={indice}>
      <input
        id={id}
        type={motDePasse && visible ? "text" : type}
        aria-describedby={indice ? `${id}-indice` : undefined}
        {...rest}
        className={cn(CHAMP, motDePasse ? "pr-13" : "pr-space-lg", className)}
      />
      {motDePasse && (
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t("Masquer le mot de passe") : t("Afficher le mot de passe")}
          className="absolute top-1.5 right-1.5 flex h-10 w-10 [@media(max-height:800px)]:h-8 [@media(max-height:800px)]:w-8 items-center justify-center rounded-xl text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
        >
          <Icon name={visible ? "visibility_off" : "visibility"} size="md" />
        </button>
      )}
    </Cadre>
  );
}

type PropsListe = Omit<ComponentProps<"select">, "id"> & {
  id: string;
  label: string;
  icone: string;
  indice?: string;
  options: { value: string; label: string }[];
};

/** Liste déroulante au même style que ChampIcone. */
export function ListeIcone({ id, label, icone, indice, options, className, ...rest }: PropsListe) {
  return (
    <Cadre id={id} label={label} icone={icone} indice={indice}>
      <select id={id} aria-describedby={indice ? `${id}-indice` : undefined} {...rest} className={cn(CHAMP, "cursor-pointer appearance-none pr-12", className)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 flex -translate-y-1/2 text-on-surface-variant">
        <Icon name="expand_more" size="md" />
      </span>
    </Cadre>
  );
}
