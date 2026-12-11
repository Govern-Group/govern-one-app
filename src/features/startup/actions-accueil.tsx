"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, Icon, Input, Modal, Select, Textarea, useToast } from "@/components/ui";
import { useT } from "@/i18n/client";

const BOUTON_TONAL = "inline-flex items-center gap-space-xs px-space-md rounded-lg bg-surface-container text-on-surface text-label-md font-semibold hover:bg-surface-container-high transition-colors";

/** « Inviter mon associé / juriste » : modale d'invitation en accès Contributeur. */
export function BoutonInviter() {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const toast = useToast();
  const envoyer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    setOuvert(false);
    toast({ title: t("Invitation envoyée"), description: t("{email} rejoint le registre des risques en accès Contributeur.", { email }) });
  };
  return (
    <>
      <button type="button" onClick={() => setOuvert(true)} className={`${BOUTON_TONAL} h-10`}>
        <Icon name="person_add" size="md" />
        <span>{t("Inviter mon associé / juriste")}</span>
      </button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Inviter mon associé / juriste")}
        description={t("Saisissez l'adresse email de votre associé ou juriste pour lui donner un accès « Contributeur » au registre des risques.")}
      >
        <form onSubmit={envoyer} className="space-y-space-md">
          <Field label={t("Adresse email")} htmlFor="invitation-email" required>
            <Input id="invitation-email" name="email" type="email" icon="mail" required placeholder={t("ex : associe@paywave.africa")} />
          </Field>
          <Field label={t("Rôle")} htmlFor="invitation-role">
            <Select id="invitation-role" name="role" options={[t("Contributeur"), t("Lecteur"), t("Juriste externe")]} />
          </Field>
          <div className="flex justify-end gap-space-sm pt-space-xs">
            <Button type="button" variant="ghost" onClick={() => setOuvert(false)}>
              {t("Annuler")}
            </Button>
            <Button type="submit" icon="send">
              {t("Envoyer l'invitation")}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

/** Copie le lien sécurisé du passeport dans le presse-papier. */
export function BoutonPartagerLien({ lien }: { lien: string }) {
  const t = useT();
  const toast = useToast();
  const partager = () => {
    navigator.clipboard?.writeText(lien).catch(() => {});
    toast({
      title: t("Lien sécurisé copié dans le presse-papier !"),
      description: t("Les investisseurs auront accès au Passeport avec filigrane dynamique."),
    });
  };
  return (
    <button
      type="button"
      onClick={partager}
      className="inline-flex h-10 w-full items-center justify-center gap-space-xs rounded-lg bg-primary px-space-md text-label-md font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary-container"
    >
      <Icon name="share" size="md" />
      <span>{t("Partager le lien sécurisé (avec mot de passe)")}</span>
    </button>
  );
}

/** « Poser une question rapide » : messagerie directe avec le mentor. */
export function BoutonQuestionMentor({ mentor, cabinet, delai }: { mentor: string; cabinet: string; delai: string }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const toast = useToast();
  const envoyer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setOuvert(false);
    toast({ title: t("Question envoyée à {mentor}", { mentor }), description: delai });
  };
  return (
    <>
      <button type="button" onClick={() => setOuvert(true)} className={`${BOUTON_TONAL} h-input w-full justify-center`}>
        <Icon name="chat_bubble_outline" size="md" />
        <span>{t("Poser une question rapide")}</span>
      </button>
      <Modal open={ouvert} onClose={() => setOuvert(false)} title={t("Messagerie directe avec {mentor}", { mentor })} description={`${cabinet} • ${delai}`}>
        <form onSubmit={envoyer} className="space-y-space-md">
          <Field label={t("Votre question")} htmlFor="question-mentor" required>
            <Textarea id="question-mentor" name="question" rows={4} required placeholder={t("ex : Faut-il déclarer notre registre de traitements à la CDP avant la levée Série A ?")} />
          </Field>
          <div className="flex justify-end gap-space-sm">
            <Button type="button" variant="ghost" onClick={() => setOuvert(false)}>
              {t("Annuler")}
            </Button>
            <Button type="submit" icon="send">
              {t("Envoyer la question")}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
