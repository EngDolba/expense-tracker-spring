import { ChevronRight } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { buildCategoryTree, type CategoryTreeNode } from "@/lib/categories";
import { useFormatMoney } from "@/lib/format";
import { sharedCopy, useCopy } from "@/lib/i18n";
import type { Category, CategoryTotals } from "@/lib/types/finance";
import { useStoredState } from "@/lib/use-stored-state";
import { cn } from "@/lib/utils";

type Total = { amount: number; count: number };

/** Each node's own total plus every descendant's. */
function rollUp(tree: CategoryTreeNode[], totals: CategoryTotals) {
  const rolled = new Map<string, Total>();
  const visit = (node: CategoryTreeNode): Total => {
    const total = { ...(totals[node.id] ?? { amount: 0, count: 0 }) };
    for (const child of node.children) {
      const childTotal = visit(child);
      total.amount += childTotal.amount;
      total.count += childTotal.count;
    }
    rolled.set(node.id, total);
    return total;
  };
  tree.forEach(visit);
  return rolled;
}

/**
 * The category tree with each branch's total rolled up from its children,
 * expandable level by level. Which branches are open is remembered per
 * `storageKey`.
 */
export function BranchingLedger({
  categories,
  totals,
  storageKey,
}: {
  categories: Category[];
  totals: CategoryTotals;
  storageKey: string;
}) {
  const t = useCopy(sharedCopy);
  const formatMoney = useFormatMoney();
  const tree = useMemo(() => buildCategoryTree(categories), [categories]);
  const rollups = useMemo(() => rollUp(tree, totals), [tree, totals]);
  const [expanded, setExpanded] = useStoredState<string[]>(storageKey, []);

  if (!tree.length) return <EmptyState>{t.noData}</EmptyState>;

  const grandTotal = tree.reduce((sum, node) => sum + (rollups.get(node.id)?.amount ?? 0), 0);
  const toggle = (id: string) =>
    setExpanded(expanded.includes(id) ? expanded.filter((open) => open !== id) : [...expanded, id]);

  const renderNodes = (nodes: CategoryTreeNode[], depth: number): ReactNode =>
    nodes.map((node) => {
      const total = rollups.get(node.id) ?? { amount: 0, count: 0 };
      const isOpen = expanded.includes(node.id);
      const share = grandTotal ? (total.amount / grandTotal) * 100 : 0;
      return (
        <div key={node.id}>
          <div
            className="flex items-start gap-2.5 border-b border-line py-3 transition-colors hover:bg-yellow-soft"
            style={{ paddingLeft: depth * 20 }}
          >
            <button
              type="button"
              onClick={() => toggle(node.id)}
              aria-expanded={isOpen}
              aria-label={`Toggle ${node.name}`}
              disabled={!node.children.length}
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-sm border-2 border-border bg-surface",
                "disabled:cursor-default disabled:border-transparent disabled:bg-transparent disabled:text-transparent",
              )}
            >
              <ChevronRight size={14} className={cn("transition-transform", isOpen && "rotate-90")} />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-4">
                <span className="truncate font-semibold">{node.name}</span>
                <span className="font-mono text-[13px] font-semibold tabular-nums">{formatMoney(total.amount)}</span>
              </div>
              <div className="mt-1.5 flex items-center gap-3">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full border-[1.5px] border-border bg-surface-sunk">
                  <span
                    className="block h-full origin-left rounded-full bg-yellow transition-[width] duration-500"
                    style={{ width: `${Math.min(100, share)}%` }}
                  />
                </div>
                <span className="whitespace-nowrap font-mono text-[11px] text-ink-soft">
                  {total.count} · {share.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
          {isOpen ? renderNodes(node.children, depth + 1) : null}
        </div>
      );
    });

  return <div>{renderNodes(tree, 0)}</div>;
}
