"use client";

import { useMemo, useState } from "react";
import { flexRender } from "@tanstack/react-table";
import {
  getCoreRowModel,
  getSortedRowModel,
  legacyCreateColumnHelper,
  useLegacyTable,
} from "@tanstack/react-table/legacy";
import type { SortingState } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { memberRows } from "@/lib/debrief-analytics";
import type { MemberRow } from "@/lib/debrief-analytics";
import { useLang } from "@/lib/i18n";
import type { DebriefPayload, TripBundle } from "@/lib/types";

type Props = { bundle: TripBundle; debrief: DebriefPayload };

/**
 * kibo/Table pattern on TanStack v9 legacy (`useLegacyTable`): sortable
 * per-Member breakdown inside its own scroll container.
 */
export function MemberMetricsTableCard({ bundle, debrief }: Props) {
  const { t } = useLang();
  const [sorting, setSorting] = useState<SortingState>([]);
  const rows = useMemo(() => memberRows(bundle, debrief), [bundle, debrief]);

  const columns = useMemo(() => {
    const helper = legacyCreateColumnHelper<MemberRow>();
    const str = (value: string): unknown => value;
    const num = (value: number): unknown => value;
    return [
      helper.accessor((row: MemberRow): unknown => str(row.name), {
        id: "name",
        header: t("debriefColumnMember"),
        cell: (ctx) => (
          <span className="font-medium text-ink">{ctx.row.original.name}</span>
        ),
      }),
      helper.accessor((row: MemberRow): unknown => str(row.role), {
        id: "role",
        header: t("debriefColumnRole"),
        cell: (ctx) => (
          <span className="text-ink-muted">{ctx.row.original.role}</span>
        ),
      }),
      helper.accessor((row: MemberRow): unknown => num(row.packed), {
        id: "packed",
        header: t("debriefColumnPacked"),
        cell: (ctx) => (
          <span className="tabular-nums text-ink">
            {ctx.row.original.packed}/{ctx.row.original.total}
          </span>
        ),
      }),
      helper.accessor((row: MemberRow): unknown => num(row.percent), {
        id: "percent",
        header: t("debriefColumnReady"),
        cell: (ctx) => (
          <span className="tabular-nums text-ink">{ctx.row.original.percent}%</span>
        ),
      }),
      helper.accessor((row: MemberRow): unknown => num(row.saved), {
        id: "saved",
        header: t("debriefColumnSaved"),
        cell: (ctx) => (
          <span className="tabular-nums text-ink">{ctx.row.original.saved}</span>
        ),
      }),
    ];
  }, [t]);

  const table = useLegacyTable({
    data: rows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <Card>
      <CardTitle>{t("debriefMemberTitle")}</CardTitle>
      <div className="mt-3" aria-label={t("debriefMemberAria")}>
        <table className="w-full table-fixed border-collapse text-[15px]">
          <colgroup>
            <col style={{ width: "26%" }} />
            <col style={{ width: "19%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "15%" }} />
            <col style={{ width: "22%" }} />
          </colgroup>
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id} className="border-b border-border-input/40">
                {group.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const direction = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={
                        direction === "asc"
                          ? "ascending"
                          : direction === "desc"
                            ? "descending"
                            : undefined
                      }
                      className="px-1 py-1 text-left text-[13px] font-semibold text-ink-muted"
                    >
                      {canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex min-h-11 items-center gap-1 rounded-[8px] px-1 font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {direction === "asc" ? (
                            <ArrowUp aria-hidden className="size-3.5" strokeWidth={2.5} />
                          ) : direction === "desc" ? (
                            <ArrowDown aria-hidden className="size-3.5" strokeWidth={2.5} />
                          ) : (
                            <ChevronsUpDown aria-hidden className="size-3.5" strokeWidth={2.5} />
                          )}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="border-b border-border-input/25 last:border-0">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="truncate px-1 py-2.5">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
