import { Plus } from "lucide-react";
import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { Card, CardHeader } from "@/components/ui/card";
import { Disclosure } from "@/components/ui/disclosure";
import { Field, FormActions, FormGrid } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { useCopy } from "@/lib/i18n";
import { useTitle } from "@/lib/use-title";
import { createCategoryAction } from "@/modules/finance/actions";
import { CategorySelect } from "@/modules/finance/components/category-select";
import { CategoryTable } from "@/modules/finance/pages/categories/category-table";
import { categoriesCopy } from "@/modules/finance/pages/categories/copy";
import { useCategoriesPage } from "@/modules/finance/queries";

export default function CategoriesPage() {
  useTitle("Categories");
  const t = useCopy(categoriesCopy);
  const { data, loading, unavailable } = useCategoriesPage();
  if (loading) return <PageLoading />;
  const { categories, codes } = data;

  return (
    <>
      <PageHeader
        eyebrow={t.eyebrow}
        badge={t.count(categories.length)}
        title={t.categories}
        description={t.description}
      />
      {unavailable ? <DatabaseNotice /> : null}

      <Card>
        <CardHeader title={t.tree} description={t.treeDetail} />
        <Disclosure variant="inline" title={t.newCategory} className="mb-5">
          <FormGrid action={createCategoryAction}>
            <Field label={t.name}>
              <Input name="name" required />
            </Field>
            <Field label={t.parent}>
              <CategorySelect categories={categories} name="parentId" placeholder={t.root} />
            </Field>
            <FormActions>
              <SubmitButton>
                <Plus size={16} />
                {t.add}
              </SubmitButton>
            </FormActions>
          </FormGrid>
        </Disclosure>
        <CategoryTable categories={categories} codes={codes} />
      </Card>
    </>
  );
}
