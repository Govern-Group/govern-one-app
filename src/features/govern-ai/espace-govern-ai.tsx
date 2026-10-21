"use client";

import { useEffect, useRef, useState } from "react";
import type { EspaceGovernAI, Message, SessionHistorique } from "@/types/govern-ai";
import { BulleUtilisateur, EnteteConversation, RedactionEnCours, ReponseAssistant, ZoneSaisie } from "./fil-conversation";
import { Historique } from "./historique";
import { PanneauSource } from "./panneau-source";

const DELAI_REPONSE_MS = 1200;

const heureCourante = () => new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

/** Choisit la réponse simulée dont un mot-clé apparaît dans la question. */
function reponsePour(question: string, espace: EspaceGovernAI) {
  const q = question.toLowerCase();
  return espace.reponses.find((r) => r.motsCles.some((m) => q.includes(m)))?.reponse ?? espace.reponseParDefaut;
}

/** Espace conversationnel Govern AI : historique, fil de discussion et source officielle citée. */
export function EspaceGovernAIVue({ espace, auteur, initiales }: { espace: EspaceGovernAI; auteur: string; initiales: string }) {
  const [messages, setMessages] = useState<Message[]>(espace.conversation.messages);
  const [entete, setEntete] = useState({ titre: espace.conversation.titre, date: espace.conversation.date, corpus: espace.conversation.corpus });
  const [sessionActive, setSessionActive] = useState<string | null>(espace.sessions[0]?.id ?? null);
  const [texte, setTexte] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [citation, setCitation] = useState(1);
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

  const source = espace.sources.find((s) => s.citation === citation) ?? espace.sources[0];

  const proposer = (question: string) => {
    setTexte(question);
    champRef.current?.focus();
  };

  const envoyer = () => {
    const question = texte.trim();
    if (!question || enCours) return;
    const id = ++compteur.current;
    setMessages((l) => [...l, { id: `U-${id}`, role: "utilisateur", auteur, initiales, heure: heureCourante(), texte: question }]);
    setTexte("");
    setEnCours(true);
    minuterie.current = setTimeout(() => {
      const reponse = reponsePour(question, espace);
      const tokens = 180 + question.length * 3;
      setMessages((l) => [...l, { id: `A-${id}`, role: "assistant", meta: `${heureCourante()} UTC · Latence 1.2s · ${tokens} tokens`, ...reponse }]);
      setEnCours(false);
    }, DELAI_REPONSE_MS);
  };

  const nouvelle = () => {
    clearTimeout(minuterie.current);
    setEnCours(false);
    setMessages([]);
    setSessionActive(null);
    setEntete({ titre: "Nouvelle requête d'analyse", date: "Session en cours", corpus: espace.conversation.corpus });
    setTexte("");
    champRef.current?.focus();
  };

  const choisirSession = (s: SessionHistorique) => {
    setSessionActive(s.id);
    if (s.id !== espace.sessions[0]?.id) proposer(s.question);
  };

  return (
    <div className="grid w-full grid-cols-1 items-start gap-space-xl xl:grid-cols-12">
      <Historique
        sessions={espace.sessions}
        totalSessions={espace.totalSessions}
        capacites={espace.capacites}
        habilitation={espace.habilitation}
        sessionActive={sessionActive}
        onChoisir={choisirSession}
        onNouvelle={nouvelle}
      />
      <div className="flex flex-col gap-space-xl xl:col-span-5">
        <EnteteConversation titre={entete.titre} date={entete.date} corpus={entete.corpus} />
        <div className="flex flex-col gap-space-xl" aria-live="polite">
          {messages.map((m) =>
            m.role === "utilisateur" ? (
              <BulleUtilisateur key={m.id} message={m} />
            ) : (
              <ReponseAssistant key={m.id} message={m} citationActive={citation} onCitation={setCitation} onSuggestion={proposer} />
            ),
          )}
          {enCours && <RedactionEnCours />}
          <div ref={finRef} />
        </div>
        <ZoneSaisie texte={texte} onTexte={setTexte} onEnvoyer={envoyer} perimetres={espace.perimetres} enCours={enCours} champRef={champRef} />
      </div>
      <PanneauSource source={source} couverture={espace.couverture} />
    </div>
  );
}
