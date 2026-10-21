"use client";

import { ChaineDelegation } from "./chaine";
import { DetailDelegation } from "./detail";
import { AlertesDelegations, KpisDelegations } from "./indicateurs";
import { ModalesDelegations } from "./modales";
import { RegistreDelegationsListe } from "./registre";

/** Corps de l'écran : indicateurs, alertes, registre et détail, chaîne de délégation. */
export function EspaceDelegations() {
  return (
    <>
      <KpisDelegations />
      <AlertesDelegations />
      <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <RegistreDelegationsListe />
        </div>
        <div className="min-w-0 lg:col-span-7">
          <DetailDelegation />
        </div>
      </div>
      <ChaineDelegation />
      <ModalesDelegations />
    </>
  );
}
