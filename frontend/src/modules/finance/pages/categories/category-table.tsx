import { Pencil, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Table, TableCell, TableHeaderCell, TableRow } from "@/components/ui/table";
import { useCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { categoryRows, levelCount, matchesQuery } from "@/modules/finance/lib/categories";
import { CategoryEditForm } from "@/modules/finance/pages/categories/category-editor";
import { categoriesCopy } from "@/modules/finance/pages/categories/copy";
import type { CategoriesPage } from "@/modules/finance/types";

/**
 * Every category laid out like the workbook's dictionary sheet: its codes,
 * then one column per level, with the whole path written on every row. A
 * thicker line starts each top-level group; the pencil opens a row for editing.
 */
export function CategoryTable({ categories, codes }: CategoriesPage) {
  const t = useCopy(categoriesCopy);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<string | null>(null);

  const rows = categoryRows(categories, codes);
  const levels = Array.from({ length: levelCount(rows) }, (_, index) => index);
  const shown = rows.filter((row) => matchesQuery(row, query));

  return (
    <>
      <label className="mb-4 flex max-w-sm items-center gap-2">
        <Search size={16} className="shrink-0 text-ink-soft" aria-hidden="true" />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t.search}
          aria-label={t.search}
        />
      </label>

      {shown.length ? (
        <Table>
          <thead>
            <TableRow>
              <TableHeaderCell>{t.code}</TableHeaderCell>
              {levels.map((level) => (
                <TableHeaderCell key={level}>{t.levels[level] ?? t.level(level + 1)}</TableHeaderCell>
              ))}
              <TableHeaderCell>
                <span className="sr-only">{t.edit}</span>
              </TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {shown.map((row, index) => {
              const startsGroup = index > 0 && shown[index - 1].path[0].id !== row.path[0].id;
              const name = row.path.map((category) => category.name).join(" › ");
              if (row.category.id === editing) {
                return (
                  <tr key={row.category.id}>
                    <td colSpan={levels.length + 2} className="border-b border-line bg-yellow-soft px-3 py-3">
                      <p className="mb-2 text-[12.5px] font-semibold">{name}</p>
                      <CategoryEditForm category={row.category} categories={categories} onDone={() => setEditing(null)} />
                    </td>
                  </tr>
                );
              }
              return (
                <TableRow key={row.category.id} className={cn(startsGroup && "[&>td]:border-t-2 [&>td]:border-t-border")}>
                  <TableCell className="whitespace-nowrap py-2 font-mono text-[12px] text-ink-soft">
                    {row.codes.join(", ")}
                  </TableCell>
                  {levels.map((level) => (
                    <TableCell key={level} className={cn("py-2", level === row.path.length - 1 && "font-semibold")}>
                      {row.path[level]?.name}
                    </TableCell>
                  ))}
                  <TableCell className="w-10 py-1 text-right">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`${t.edit}: ${name}`}
                      onClick={() => setEditing(row.category.id)}
                    >
                      <Pencil size={14} />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </tbody>
        </Table>
      ) : (
        <EmptyState>{rows.length ? t.noMatch : t.noData}</EmptyState>
      )}
    </>
  );
}
