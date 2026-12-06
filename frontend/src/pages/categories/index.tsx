import { FolderTree, Plus } from "lucide-react";
import { CategorySelect } from "@/components/finance/category-select";
import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, FormActions, FormGrid } from "@/components/ui/field";
import { IconTile } from "@/components/ui/icon-tile";
import { Input } from "@/components/ui/input";
import { PageColumns, Stack } from "@/components/ui/layout";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { Table, TableCell, TableHeaderCell, TableRow } from "@/components/ui/table";
import { createCategoryAction } from "@/lib/actions/finance";
import { buildCategoryTree } from "@/lib/categories";
import { useCopy } from "@/lib/i18n";
import { useCategoriesPage } from "@/lib/queries";
import { useTitle } from "@/lib/use-title";
import { CategoryEditor } from "@/pages/categories/category-editor";
import { categoriesCopy } from "@/pages/categories/copy";

export default function CategoriesPage() {
  useTitle("Categories");
  const t = useCopy(categoriesCopy);
  const { data, loading, unavailable } = useCategoriesPage();
  if (loading) return <PageLoading />;
  const { categories, codes } = data;
  const tree = buildCategoryTree(categories);

  return (
    <>
      <PageHeader
        eyebrow={t.eyebrow}
        badge={t.count(categories.length)}
        title={t.categories}
        description={t.description}
      />
      {unavailable ? <DatabaseNotice /> : null}

      <PageColumns>
        <Card>
          <CardHeader title={t.tree} description={t.treeDetail} />
          {tree.length ? <CategoryEditor nodes={tree} categories={categories} /> : <EmptyState>{t.noData}</EmptyState>}
        </Card>

        <Stack>
          <Card>
            <CardHeader
              title={t.newCategory}
              description={t.newCategoryDetail}
              icon={
                <IconTile tone="pink">
                  <FolderTree />
                </IconTile>
              }
            />
            <FormGrid action={createCategoryAction}>
              <Field label={t.name} span="full">
                <Input name="name" required />
              </Field>
              <Field label={t.parent} span="full">
                <CategorySelect categories={categories} name="parentId" placeholder={t.root} />
              </Field>
              <FormActions>
                <SubmitButton>
                  <Plus size={16} />
                  {t.add}
                </SubmitButton>
              </FormActions>
            </FormGrid>
          </Card>

          <Card>
            <CardHeader title={t.codes} description={t.codesDetail} />
            {codes.length ? (
              <Table>
                <thead>
                  <TableRow>
                    <TableHeaderCell>{t.code}</TableHeaderCell>
                    <TableHeaderCell>{t.category}</TableHeaderCell>
                  </TableRow>
                </thead>
                <tbody>
                  {codes.map((code) => (
                    <TableRow key={code.id}>
                      <TableCell className="font-mono font-semibold">{code.code}</TableCell>
                      <TableCell>{code.category.name}</TableCell>
                    </TableRow>
                  ))}
                </tbody>
              </Table>
            ) : (
              <EmptyState>{t.noData}</EmptyState>
            )}
          </Card>
        </Stack>
      </PageColumns>
    </>
  );
}
