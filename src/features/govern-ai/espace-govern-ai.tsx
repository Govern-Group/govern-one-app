"use client";

import { useEffect, useRef, useState } from "react";
import type { EspaceGovernAI, Message, SessionHistorique } from "@/types/govern-ai";
import { AccueilAnalyse, BulleUtilisateur, EnteteConversation, RedactionEnCours, ReponseAssistant, ZoneSaisie } from "./fil-conversation";
import { Historique } from "./historique";
import { PanneauSource } from "./panneau-source";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";

const DELAI_REPONSE_MS = 1200;

const heureCourante = () =>
  new Date().toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

/** Choisit la réponse simulée dont un mot-clé apparaît dans la question. */
function reponsePour(question: string, espace: EspaceGovernAI) {
  const q = question.toLowerCase();
  return espace.reponses.find((r) => r.motsCles.some((m) => q.includes(m)))?.reponse ?? espace.reponseParDefaut;
}

/** Questions proposées sur l’accueil, une par capacité : celles des sessions passées correspondantes. */
const SUGGESTIONS_ACCUEIL: Record<string, string> = {
  recherche: "Quels sont les seuils de déclaration à la CENTIF applicables à la Filiale Sénégal ?",
  synthese: "Que doit contenir la politique de gestion des conflits d'intérêts présentée au CODIR ?",
  mapping: "Comment rapprocher notre matrice risques-contrôles (RCM) des exigences de la Circulaire 04-2021 ?",
  gap: "Quels écarts entre le règlement DORA et nos exigences de PCA Banque Centrale pour le Bureau Paris ?",
};

/** Libellé court d’une source : « Circulaire BCEAO n°04-2021/CB/C · Article 42 ». */
const libelleSource = (s: { titre: string; article: string }, t: (k: string) => string) => `${t(s.titre)} · ${s.article.split(/ \(| · /)[0]}`;

/** Espace conversationnel Govern AI : historique, fil de discussion et source officielle citée. */
export function EspaceGovernAIVue({ espace, auteur, initiales, prenom }: { espace: EspaceGovernAI; auteur: string; initiales: string; prenom: string }) {
  const t = useT();
  const [messages, setMessages] = useState<Message[]>(espace.conversation.messages);
  const [entete, setEntete] = useState({
    titre: espace.conversation.titre,
    date: espace.conversation.date,
    corpus: espace.conversation.corpus,
  });
  const [sessionActive, setSessionActive] = useState<string | null>(espace.sessions[0]?.id ?? null);
  const [texte, setTexte] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [citation, setCitation] = useState(1);
  const [mode, setMode] = useState(espace.capacites.find((c) => c.active)?.id ?? "");
  const [sourceOuverte, setSourceOuverte] = useState(true);
  const [historiqueDeplie, setHistoriqueDeplie] = useState(false);
  const champRef = useRef<HTMLTextAreaElement>(null);
  const finRef = useRef<HTMLDivElement>(null);
  const minuterie = useRef<ReturnType<typeof setTimeout>>(undefined);
  const compteur = useRef(0);
  const premierRendu = useRef(true);

  useEffect(() => () => clearTimeout(minuterie.current), []);
  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    finRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, enCours]);

  const libelleCitation = (n: number) => {
    const s = espace.sources.find((x) => x.citation === n);
    return s ? libelleSource(s, t) : "";
  };

  const proposer = (question: string, capacite?: string) => {
    if (capacite) setMode(capacite);
    setTexte(question);
    champRef.current?.focus();
  };

  const envoyer = () => {
    const question = texte.trim();
    if (!question || enCours) return;
    const id = ++compteur.current;
    setMessages((l) => [
      ...l,
      {
        id: `U-${id}`,
        role: "utilisateur",
        auteur,
        initiales,
        heure: heureCourante(),
        texte: question,
      },
    ]);
    setTexte("");
    setEnCours(true);
    minuterie.current = setTimeout(() => {
      const reponse = reponsePour(question, espace);
      const tokens = 180 + question.length * 3;
      setMessages((l) => [
        ...l,
        {
          id: `A-${id}`,
          role: "assistant",
          meta: t("{heure} UTC · Latence 1,2 s · {n} jetons", { heure: heureCourante(), n: tokens }),
          ...reponse,
        },
      ]);
      setEnCours(false);
    }, DELAI_REPONSE_MS);
  };

  const nouvelle = () => {
    clearTimeout(minuterie.current);
    setEnCours(false);
    setMessages([]);
    setSessionActive(null);
    setEntete({
      titre: t("Nouvelle requête d'analyse"),
      date: "Session en cours",
      corpus: espace.conversation.corpus,
    });
    setTexte("");
    champRef.current?.focus();
  };

  const choisirSession = (s: SessionHistorique) => {
    setSessionActive(s.id);
    if (s.id !== espace.sessions[0]?.id) proposer(s.question);
  };

  const montrerCitation = (n: number) => {
    setCitation(n);
    setSourceOuverte(true);
  };

  const vide = messages.length === 0 && !enCours;
  const avecSource = !vide && sourceOuverte;
  const saisie = (
    <ZoneSaisie
      texte={texte}
      onTexte={setTexte}
      onEnvoyer={envoyer}
      perimetres={espace.perimetres}
      capacites={espace.capacites}
      mode={mode}
      onMode={setMode}
      enCours={enCours}
      champRef={champRef}
      large={vide}
    />
  );
  return (
    <div className="flex w-full flex-col items-stretch gap-space-md xl:min-h-0 xl:flex-1 xl:flex-row">
      <Historique
        sessions={espace.sessions}
        totalSessions={espace.totalSessions}
        habilitation={espace.habilitation}
        sessionActive={sessionActive}
        onChoisir={choisirSession}
        onNouvelle={nouvelle}
        deplie={!avecSource || historiqueDeplie}
        onBasculer={avecSource ? () => setHistoriqueDeplie((d) => !d) : undefined}
      />
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-line bg-surface-container-lowest shadow-hairline">
        {!vide && <EnteteConversation titre={t(entete.titre)} date={entete.date} corpus={entete.corpus} modele={`${espace.usage.modele} · ${espace.usage.securite}`} />}
        <div className={cn("flex min-h-0 flex-1 flex-col gap-space-lg overflow-y-auto px-space-lg py-space-lg", vide && "justify-center")} aria-live="polite">
          {vide ? (
            <AccueilAnalyse prenom={prenom} capacites={espace.capacites} suggestions={SUGGESTIONS_ACCUEIL} onSuggestion={proposer} saisie={saisie} />
          ) : (
            messages.map((m) =>
              m.role === "utilisateur" ? (
                <BulleUtilisateur key={m.id} message={m} />
              ) : (
                <ReponseAssistant key={m.id} message={m} citationActive={sourceOuverte ? citation : 0} onCitation={montrerCitation} libelleCitation={libelleCitation} onSuggestion={proposer} />
              ),
            )
          )}
          {enCours && <RedactionEnCours />}
          <div ref={finRef} />
        </div>
        {!vide && saisie}
      </section>
      {avecSource && <PanneauSource sources={espace.sources} citation={citation} onCitation={setCitation} onFermer={() => setSourceOuverte(false)} couverture={espace.couverture} />}
    </div>
  );
}
