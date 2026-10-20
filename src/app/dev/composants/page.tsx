import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  AiTag,
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  Checkbox,
  DataTable,
  EmptyState,
  Field,
  FilterBar,
  Heatmap,
  Icon,
  IconButton,
  Input,
  KpiCard,
  PageHeader,
  ProgressBar,
  Radio,
  ResetFiltersButton,
  RiskChip,
  SearchBar,
  Select,
  StatusBadge,
  Stepper,
  Textarea,
  Toast,
  Toggle,
  type HeatmapCell,
} from "@/components/ui";
import { DemoInteractif } from "@/features/dev/demo-interactif";
import type { NiveauRisque } from "@/types/commun";

export const metadata: Metadata = { title: "Composants" };

function Bloc({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <Card variant="border">
      <h2 className="mb-space-md text-label-md text-on-surface-variant uppercase">{titre}</h2>
      <div className="flex flex-wrap items-center gap-space-md">{children}</div>
    </Card>
  );
}

const exemples = [
  { id: "R-014", libelle: "Entrave à l'indépendance de la fonction RCCI", niveau: "modere" as NiveauRisque, score: 8, statut: "En cours" },
  { id: "R-052", libelle: "Attaque par ransomware ciblant le core banking", niveau: "critique" as NiveauRisque, score: 25, statut: "En retard" },
  { id: "R-104", libelle: "Défaillance d'un prestataire informatique critique", niveau: "eleve" as NiveauRisque, score: 10, statut: "Validé" },
];

const niveaux: NiveauRisque[][] = [
  ["modere", "eleve", "critique", "critique", "critique"],
  ["faible", "modere", "eleve", "critique", "critique"],
  ["faible", "modere", "eleve", "eleve", "critique"],
  ["faible", "faible", "modere", "eleve", "eleve"],
  ["faible", "faible", "faible", "modere", "modere"],
];
const comptes = [
  [1, 3, 5, 3, 2],
  [2, 4, 8, 4, 1],
  [5, 9, 18, 11, 2],
  [8, 14, 16, 7, 3],
  [12, 6, 4, 1, 1],
];
const cellules: HeatmapCell[][] = niveaux.map((l, i) => l.map((niveau, j) => ({ niveau, count: comptes[i][j] })));

/** Catalogue des composants du design system (page de développement). */
export default function Page() {
  return (
    <main className="mx-auto max-w-content-sm space-y-space-xl p-margin-desktop">
      <PageHeader
        breadcrumb={[{ label: "Développement", href: "/accueil" }, { label: "Composants" }]}
        title="Design system Govern One"
        description="Composants génériques de src/components/ui, construits à partir des maquettes Stitch."
        actions={
          <>
            <Button variant="secondary" icon="download">
              Exporter
            </Button>
            <Button icon="add">Nouveau risque</Button>
          </>
        }
      />

      <Bloc titre="Icon">
        {(["2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl"] as const).map((s) => (
          <Icon key={s} name="verified_user" size={s} className="text-primary-container" />
        ))}
        <Icon name="star" size="2xl" filled className="text-warning" />
      </Bloc>

      <Bloc titre="Button / IconButton">
        <Button>Primaire</Button>
        <Button variant="secondary" icon="download">
          Secondaire
        </Button>
        <Button variant="tonal" icon="filter_alt">
          Tonal
        </Button>
        <Button variant="ghost">Discret</Button>
        <Button variant="outline">Contour</Button>
        <Button variant="danger" icon="delete">
          Supprimer
        </Button>
        <Button variant="link" iconRight="chevron_right">
          Lien
        </Button>
        <Button size="xs">XS</Button>
        <Button size="sm">SM</Button>
        <Button size="lg">LG</Button>
        <Button href="/risques" variant="secondary" iconRight="arrow_forward">
          Vers le registre
        </Button>
        <IconButton icon="notifications" label="Notifications" badge={3} />
        <IconButton icon="more_vert" label="Plus d'actions" variant="secondary" />
        <IconButton icon="add" label="Ajouter" variant="primary" />
      </Bloc>

      <Bloc titre="Badge / StatusBadge / AiTag / RiskChip">
        {(["neutral", "muted", "primary", "primary-soft", "secondary", "success", "warning", "danger", "danger-soft", "info", "tertiary", "outline"] as const).map((t) => (
          <Badge key={t} tone={t}>
            {t}
          </Badge>
        ))}
        <Badge tone="secondary" uppercase size="xs">
          Live UMOA
        </Badge>
        <Badge tone="danger-soft" dot="bg-danger">
          En retard de 4j
        </Badge>
        <StatusBadge status="En cours" />
        <StatusBadge status="Conforme" />
        <StatusBadge status="En retard" />
        <AiTag />
        <AiTag label="Généré par IA" />
        <RiskChip niveau="faible" score={4} />
        <RiskChip niveau="modere" score={8} />
        <RiskChip niveau="eleve" score={16} />
        <RiskChip niveau="critique" score={25} />
        <RiskChip niveau="critique" size="sm" />
      </Bloc>

      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Taux de conformité globale" icon="verified_user" value="78%" suffix={<span className="text-body-sm font-medium text-secondary">+4 pts</span>}>
          <ProgressBar value={78} className="mb-space-sm" />
          <span className="text-mini text-on-surface-variant">vs 74% au T4 2024</span>
        </KpiCard>
        <KpiCard label="Risques critiques" icon="crisis_alert" iconClassName="text-error" value="6" valueClassName="text-error">
          <ProgressBar value={75} barClassName="bg-error" />
        </KpiCard>
        <Card>
          <CardHeader title="Carte" icon="policy" subtitle="Sous-titre de carte" />
          <p className="text-body-sm text-on-surface-variant">Contenu de carte.</p>
        </Card>
        <Card variant="muted">
          <ProgressBar value={58} size="lg" barClassName="bg-outline" />
          <ProgressBar value={86} size="sm" className="mt-space-md" />
          <ProgressBar value={40} size="xs" barClassName="bg-warning" className="mt-space-md" />
        </Card>
      </div>

      <Bloc titre="Avatar">
        <Avatar initiales="AO" />
        <Avatar initiales="KT" tone="secondary" size="lg" />
        <Avatar tone="primary" />
        <Avatar initiales="OF" shape="square" size="sm" />
      </Bloc>

      <Card variant="border">
        <h2 className="mb-space-md text-label-md text-on-surface-variant uppercase">Formulaires</h2>
        <div className="grid grid-cols-1 gap-space-lg md:grid-cols-3">
          <Field label="Libellé du risque" htmlFor="demo-libelle" required>
            <Input id="demo-libelle" placeholder="Saisir un libellé" />
          </Field>
          <Field label="Recherche" htmlFor="demo-recherche">
            <Input id="demo-recherche" icon="search" placeholder="Rechercher…" />
          </Field>
          <Field label="Catégorie" htmlFor="demo-cat">
            <Select id="demo-cat" options={["Gouvernance", "Juridique & Réglo.", "Cyber & Données"]} />
          </Field>
          <Field label="Description" htmlFor="demo-desc" className="md:col-span-2" error="Champ obligatoire">
            <Textarea id="demo-desc" className="border-danger" />
          </Field>
          <div className="flex flex-col gap-space-sm">
            <Checkbox id="demo-c1" label="Risque réglementaire" defaultChecked />
            <Radio id="demo-r1" name="demo-r" label="Signalement anonyme" defaultChecked />
            <Radio id="demo-r2" name="demo-r" label="Signalement identifié" />
            <Toggle id="demo-t1" label="Lien public actif" defaultChecked />
          </div>
        </div>
      </Card>

      <FilterBar
        search={<SearchBar placeholder="Rechercher par libellé, code ID…" shortcut="Ctrl+K" />}
        summary={
          <>
            <span className="text-on-surface-variant">142 risques répertoriés</span>
            <ResetFiltersButton />
          </>
        }
      >
        <Select options={["Toutes catégories"]} className="w-48" aria-label="Catégorie" />
        <Select options={["Tous propriétaires"]} className="w-48" aria-label="Propriétaire" />
      </FilterBar>

      <Card padding="none" className="overflow-hidden">
        <DataTable
          rows={exemples}
          rowKey={(r) => r.id}
          rowClassName={(r) => (r.niveau === "critique" ? "bg-danger-tint/40" : undefined)}
          columns={[
            { key: "id", header: "ID", render: (r) => <span className="font-mono font-bold tabular">{r.id}</span> },
            { key: "libelle", header: "Libellé", render: (r) => r.libelle },
            { key: "residuel", header: "Résiduel", align: "center", render: (r) => <RiskChip niveau={r.niveau} score={r.score} /> },
            { key: "statut", header: "Statut", align: "right", render: (r) => <StatusBadge status={r.statut} /> },
          ]}
        />
      </Card>

      <div className="grid grid-cols-1 gap-space-lg lg:grid-cols-2">
        <Card>
          <CardHeader title="Heatmap" icon="grid_view" />
          <Heatmap
            cells={cellules}
            rowAxisLabel="Probabilité"
            rowLabels={["5. Quotidien", "4. Fréquent", "3. Possible", "2. Rare", "1. Improbable"]}
            colLabels={["1", "2", "3", "4", "5"]}
            colAxisLabel="Impact (1 à 5)"
          />
        </Card>
        <Card className="space-y-space-xl">
          <CardHeader title="Stepper, Toast, EmptyState" icon="linear_scale" />
          <Stepper
            steps={[
              { label: "Identité", status: "done" },
              { label: "Questionnaire", status: "current" },
              { label: "Pièces", status: "todo" },
              { label: "Signature", status: "locked" },
            ]}
          />
          <Stepper
            orientation="vertical"
            steps={[
              { label: "Étape 1 : Gouvernance de base", description: "Complété (100 %)", status: "done" },
              { label: "Étape 2 : Registre des risques", description: "En cours", status: "current" },
            ]}
          />
          <Toast title="Politique enregistrée" description="La version 3.2 a été publiée." />
          <EmptyState icon="search_off" title="Aucun résultat" description="Modifiez vos filtres pour élargir la recherche." />
        </Card>
      </div>

      <Card variant="border">
        <h2 className="mb-space-md text-label-md text-on-surface-variant uppercase">Tabs, Pagination, Drawer, Modal, Toast (interactifs)</h2>
        <DemoInteractif />
      </Card>
    </main>
  );
}
