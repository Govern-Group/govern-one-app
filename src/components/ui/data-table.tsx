import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Column<T> = {
  key: string;
  header: ReactNode;
  align?: "left" | "right" | "center";
  className?: string;
  headerClassName?: string;
  render: (row: T, index: number) => ReactNode;
};

type Props<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Classes supplémentaires d'une ligne (ligne sélectionnée, alerte…). */
  rowClassName?: (row: T) => string | undefined;
  headClassName?: string;
  className?: string;
  empty?: ReactNode;
  footer?: ReactNode;
};

const ALIGN = { left: "text-left", right: "text-right", center: "text-center" } as const;

/** Tableau de données réglementaires : en-tête gris, lignes séparées par une bordure 1 px. */
export function DataTable<T>({ columns, rows, rowKey, rowClassName, headClassName, className, empty, footer }: Props<T>) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className={cn("border-b border-outline-variant/60 bg-surface-container-low", headClassName)}>
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cn("px-space-md py-space-sm text-caption font-semibold tracking-wider text-on-surface-variant uppercase", ALIGN[c.align ?? "left"], c.headerClassName)}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && empty ? (
            <tr>
              <td colSpan={columns.length}>{empty}</td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr key={rowKey(row)} className={cn("border-b border-outline-variant/40 transition-colors hover:bg-surface-container-low/60", rowClassName?.(row))}>
                {columns.map((c) => (
                  <td key={c.key} className={cn("px-space-md py-space-md align-middle text-body-sm", ALIGN[c.align ?? "left"], c.className)}>
                    {c.render(row, i)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      {footer}
    </div>
  );
}
