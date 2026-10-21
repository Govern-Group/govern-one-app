import { cacheLife } from "next/cache";
import { registreDecisions } from "@/mocks/data/gouvernance-decisions";

/** Registre des décisions et mandats issus des séances des instances délibérantes. */
export async function getRegistreDecisions() {
  "use cache";
  cacheLife("hours");
  return registreDecisions;
}
