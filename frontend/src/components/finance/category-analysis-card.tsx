import { BranchingLedger } from "@/components/finance/branching-ledger";
import { Card, CardHeader } from "@/components/ui/card";
import type { Category, CategoryTotals } from "@/lib/types/finance";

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
