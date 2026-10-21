import { cacheLife } from "next/cache";
import { donneesInstances } from "@/mocks/data/gouvernance-instances";
import { getEspacePolitiques, getEspaceReunions } from "@/lib/api/gouvernance";
import type {
  AlerteMandat,
  EspaceInstances,
  InstanceVue,
  MembreVue,
  SeanceCalendrierVue,
  TexteReference,
} from "@/types/gouvernance-instances";

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const MOIS_LONGS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const JOUR_MS = 86_400_000;

/** Lecture d'une date ISO (AAAA-MM-JJ) sans dépendre du fuseau horaire. */
function decouper(iso: string) {
  const [a, m, j] = iso.split("-").map(Number);
  return { a, m, j };
}

const jourUtc = (iso: string) => {
  const { a, m, j } = decouper(iso);
  return Date.UTC(a, m - 1, j);
};

/** « 30/06/2025 » */
function dateNumerique(iso: string) {
  const { a, m, j } = decouper(iso);
  return `${String(j).padStart(2, "0")}/${String(m).padStart(2, "0")}/${a}`;
}

/** « 15 mars 2025 » */
function dateLongue(iso: string) {
  const { a, m, j } = decouper(iso);
  return `${j === 1 ? "1er" : j} ${MOIS_LONGS[m - 1]} ${a}`;
}

/** « 15 mars » */
function dateCourte(iso: string) {
  const { m, j } = decouper(iso);
  return `${j} ${MOIS[m - 1]}`;
}

const pct = (n: number, d: number) => (d ? (n / d) * 100 : 0);

/**
 * Instances statutaires : composition, mandats, calendrier et évaluation.
 * Croise les séances de l'espace Réunions et les textes du référentiel Politiques & Chartes.
 */
export async function getEspaceInstances(): Promise<EspaceInstances> {
  "use cache";
  cacheLife("hours");

  const [reunions, politiques] = await Promise.all([getEspaceReunions(), getEspacePolitiques()]);
  const { dateReference, horizonAlerteJours, administrateurs, instances, pied } = donneesInstances;
  const reference = jourUtc(dateReference);
  const parId = new Map(administrateurs.map((a) => [a.id, a]));

  const texte = (code: string): TexteReference => {
    const p = politiques.politiques.find((x) => x.code === code);
    const statut = p ? (politiques.statuts.find((s) => s.id === p.statut)?.libelle ?? p.statut) : "—";
    return { code, titre: p?.titre ?? code, version: p?.version ?? "—", statut, href: "/gouvernance/politiques" };
  };

  const vues: InstanceVue[] = instances.map((instance) => {
    const membres: MembreVue[] = instance.membres.map((m) => {
      const administrateur = parId.get(m.administrateurId);
      if (!administrateur) throw new Error(`Administrateur inconnu : ${m.administrateurId}`);
      return {
        ...m,
        administrateur,
        designationTexte: dateNumerique(m.designation),
        nominationTexte: dateNumerique(administrateur.nomination),
        finMandatTexte: dateNumerique(administrateur.finMandat),
        joursAvantFin: Math.round((jourUtc(administrateur.finMandat) - reference) / JOUR_MS),
        assiduite: m.convocations ? pct(m.presences, m.convocations) : null,
      };
    });
    const president = membres.find((m) => m.role === "president") ?? membres[0];
    const independants = membres.filter((m) => m.administrateur.qualite === "independant").length;
    const partIndependants = membres.length ? independants / membres.length : 0;
    const presences = membres.reduce((s, m) => s + m.presences, 0);
    const convocations = membres.reduce((s, m) => s + m.convocations, 0);

    const calendrier: SeanceCalendrierVue[] = instance.calendrier.map((s) => {
      const jour = jourUtc(s.date);
      const statut = jour < reference ? "tenue" : jour === reference ? "en-cours" : "programmee";
      const seance = s.seanceId ? reunions.seances.find((x) => x.id === s.seanceId) : undefined;
      return {
        ...s,
        dateLongue: dateLongue(s.date),
        dateCourte: dateCourte(s.date),
        statut,
        statutReunion: seance?.statut,
        href: seance ? `/gouvernance/reunions?seance=${seance.id}` : "/gouvernance/reunions",
      };
    });

    const moyenne = instance.evaluation.criteres.reduce((s, c) => s + c.note, 0) / instance.evaluation.criteres.length;

    return {
      ...instance,
      membres,
      president,
      independants,
      partIndependants,
      conformeIndependance: partIndependants >= instance.exigenceIndependance.part && (instance.id === "ca" || president.administrateur.qualite === "independant"),
      assiduite: pct(presences, convocations),
      seancesTenues: calendrier.filter((s) => s.statut === "tenue").length,
      calendrier,
      prochaine: calendrier.find((s) => s.statut !== "tenue"),
      charte: texte(instance.referentiels[0]),
      referentiels: instance.referentiels.map(texte),
      evaluation: { ...instance.evaluation, dateTexte: dateNumerique(instance.evaluation.date), moyenne },
    };
  });

  // Administrateurs siégeant dans au moins une instance.
  const siegeants = new Set(vues.flatMap((v) => v.membres.map((m) => m.administrateurId)));
  const membresConseil = administrateurs.filter((a) => siegeants.has(a.id));
  const independants = membresConseil.filter((a) => a.qualite === "independant").length;
  const toutes = vues.flatMap((v) => v.membres);
  const conseil = vues.find((v) => v.id === "ca");

  const alertes: AlerteMandat[] = membresConseil
    .map((a) => ({ a, jours: Math.round((jourUtc(a.finMandat) - reference) / JOUR_MS) }))
    .filter(({ jours }) => jours <= horizonAlerteJours)
    .sort((x, y) => x.jours - y.jours)
    .map(({ a, jours }) => {
      const appartenances = vues.filter((v) => v.membres.some((m) => m.administrateurId === a.id));
      return {
        administrateur: a,
        finMandatTexte: dateNumerique(a.finMandat),
        joursAvantFin: jours,
        instances: appartenances.map((v) => ({ id: v.id, sigle: v.sigle })),
        presidences: appartenances.filter((v) => v.president.administrateurId === a.id).map((v) => v.sigle),
      };
    });

  return {
    dateReferenceTexte: dateLongue(dateReference),
    horizonAlerteJours,
    kpis: {
      instances: vues.length,
      comites: vues.filter((v) => v.id !== "ca").length,
      administrateurs: membresConseil.length,
      independants,
      tauxIndependance: pct(independants, membresConseil.length),
      seuilIndependance: (conseil?.exigenceIndependance.part ?? 1 / 3) * 100,
      assiduiteMoyenne: pct(
        toutes.reduce((s, m) => s + m.presences, 0),
        toutes.reduce((s, m) => s + m.convocations, 0),
      ),
      seancesTenues: vues.reduce((s, v) => s + v.seancesTenues, 0),
    },
    administrateurs: membresConseil,
    instances: vues,
    alertes,
    instanceActiveId: "ca",
    pied,
  };
}
