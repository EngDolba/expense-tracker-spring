import { ChoiceChip } from "@/components/ui/choice-chip";
import { Field } from "@/components/ui/field";
import { RangeDate } from "@/components/ui/range-date";
import { NativeSelect } from "@/components/ui/input";
import { useCopy } from "@/lib/i18n";
import { categoryOptions } from "@/modules/finance/components/category-select";
import { buildCategoryTree } from "@/modules/finance/lib/categories";
import { withEnd, type DateRange } from "@/lib/date-range";
import { matchingPreset, presetRange, RANGE_PRESETS } from "@/modules/finance/lib/report";
import { reportsCopy } from "@/modules/finance/pages/reports/copy";
import type { Category } from "@/modules/finance/types";

/** The one filter row: a period (preset or custom) and a category branch. Everything below follows it. */
export function ReportFilters({
  range,
  today,
  categories,
  categoryId,
  onRange,
  onCategory,
}: {
  range: DateRange;
  today: string;
  categories: Category[];
  categoryId: string | null;
  onRange: (range: DateRange) => void;
  onCategory: (categoryId: string | null) => void;
}) {
  const t = useCopy(reportsCopy);
  const preset = matchingPreset(range, today);

  return (
    <section aria-label={t.filters} className="mb-8 flex flex-wrap items-end gap-3">
      <div className="flex flex-wrap gap-2">
        {RANGE_PRESETS.map((option) => (
          <ChoiceChip key={option} selected={preset === option} onClick={() => onRange(presetRange(option, today))}>
            {t.presets[option]}
          </ChoiceChip>
        ))}
      </div>
      <RangeDate label={t.from} value={range.from} onApply={(from) => onRange(withEnd(range, "from", from))} />
      <RangeDate label={t.to} value={range.to} onApply={(to) => onRange(withEnd(range, "to", to))} />
      <Field label={t.category} span="auto" className="w-60">
        <NativeSelect value={categoryId ?? ""} onChange={(event) => onCategory(event.target.value || null)}>
          <option value="">{t.allCategories}</option>
          {categoryOptions(buildCategoryTree(categories)).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      </Field>
    </section>
  );
}
