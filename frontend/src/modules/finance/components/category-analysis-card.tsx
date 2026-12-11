import { Card, CardHeader } from "@/components/ui/card";
import { BranchingLedger } from "@/modules/finance/components/branching-ledger";
import type { Category, CategoryTotals } from "@/modules/finance/types";

/** A card with one ledger's totals rolled up the category tree. */
export function CategoryAnalysisCard({
  title,
  description,
  categories,
  totals,
  storageKey,
}: {
  title: string;
  description: string;
  categories: Category[];
  totals: CategoryTotals;
  /** Where the open branches are remembered; one per ledger. */
  storageKey: string;
}) {
  return (
    <Card>
      <CardHeader title={title} description={description} />
      <BranchingLedger categories={categories} totals={totals} storageKey={storageKey} />
    </Card>
  );
}
