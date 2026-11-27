#!/usr/bin/env node
// Génère src/types/api.gen.ts à partir de la spec OpenAPI du backend.
// Usage : node scripts/generate-api-types.mjs [url-ou-fichier]
//   défaut : $API_URL/docs-json, sinon https://govern-v2-api.govern-one.com/docs-json
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const racine = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const source =
  process.argv[2] ?? `${(process.env.API_URL ?? "https://govern-v2-api.govern-one.com").replace(/\/$/, "")}/docs-json`;

const spec = JSON.parse(
  source.startsWith("http") ? await (await fetch(source)).text() : await readFile(source, "utf8"),
);

const nom = (ref) => ref.split("/").pop().replace(/[^A-Za-z0-9_]/g, "_");
const cle = (k) => (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : JSON.stringify(k));
const commentaire = (t, indent) =>
  t ? `${indent}/** ${String(t).replace(/\*\//g, "* /").replace(/\s*\n\s*/g, " ").slice(0, 300)} */\n` : "";

function type(s, indent = "") {
  if (!s) return "unknown";
  if (s.$ref) return nom(s.$ref);
  if (s.oneOf || s.anyOf) return (s.oneOf ?? s.anyOf).map((x) => type(x, indent)).join(" | ");
  if (s.allOf) return s.allOf.map((x) => type(x, indent)).join(" & ");
  if (s.enum) return s.enum.map((v) => JSON.stringify(v)).join(" | ");
  const nullable = s.nullable ? " | null" : "";
  switch (s.type) {
    case "string":
      return "string" + nullable;
    case "integer":
    case "number":
      return "number" + nullable;
    case "boolean":
      return "boolean" + nullable;
    case "array":
      return `Array<${type(s.items, indent)}>` + nullable;
    case "object":
    case undefined: {
      const props = s.properties ?? {};
      const requis = new Set(s.required ?? []);
      const lignes = Object.entries(props).map(
        ([k, v]) =>
          `${commentaire(v.description, indent + "  ")}${indent}  ${cle(k)}${requis.has(k) ? "" : "?"}: ${type(v, indent + "  ")};`,
      );
      if (s.additionalProperties && typeof s.additionalProperties === "object")
        lignes.push(`${indent}  [cle: string]: ${type(s.additionalProperties, indent + "  ")};`);
      else if (s.additionalProperties === true || (!lignes.length && s.type === "object"))
        lignes.push(`${indent}  [cle: string]: unknown;`);
      if (!lignes.length) return "unknown" + nullable;
      return `{\n${lignes.join("\n")}\n${indent}}` + nullable;
    }
    default:
      return "unknown";
  }
}

let sortie = `// Fichier généré par scripts/generate-api-types.mjs — ne pas modifier à la main.
// Source : ${source} (${spec.info?.title} ${spec.info?.version})

`;
for (const [k, s] of Object.entries(spec.components?.schemas ?? {})) {
  sortie += `${commentaire(s.description, "")}export type ${nom(k)} = ${type(s)};\n\n`;
}

// Table des routes : chemin + méthode → corps attendu et réponse 2xx.
sortie += "export interface Routes {\n";
for (const [p, methodes] of Object.entries(spec.paths ?? {})) {
  for (const [m, op] of Object.entries(methodes)) {
    const corps = op.requestBody?.content?.["application/json"]?.schema;
    const ok = Object.entries(op.responses ?? {}).find(([c]) => c.startsWith("2"))?.[1];
    const rep = ok?.content?.["application/json"]?.schema;
    sortie += `${commentaire(op.summary, "  ")}  ${JSON.stringify(`${m.toUpperCase()} ${p}`)}: { body: ${corps ? type(corps, "    ") : "never"}; response: ${rep ? type(rep, "    ") : "unknown"} };\n`;
  }
}
sortie += "}\n";

const cible = path.join(racine, "src/types/api.gen.ts");
await writeFile(cible, sortie);
console.log(`${Object.keys(spec.components?.schemas ?? {}).length} schémas, ${Object.keys(spec.paths ?? {}).length} chemins → ${path.relative(racine, cible)}`);
