import { createAction, deleteAction, formAction, recordId, archiveAction, updateAction } from "@/lib/actions/form-action";
import { api } from "@/lib/api";
import { financePaths } from "@/modules/finance/paths";

export const createCategoryAction = createAction("/api/categories");
export const updateCategoryAction = updateAction("/api/categories");
export const archiveCategoryAction = archiveAction("/api/categories");

export const createExpenseAction = createAction("/api/expenses");
export const deleteExpenseAction = deleteAction("/api/expenses");
export const createRuleAction = createAction("/api/rules");
export const deleteRuleAction = deleteAction("/api/rules");

export const createPartyAction = createAction("/api/obligations/parties");
export const createCaseAction = createAction("/api/obligations/cases");
export const createObligationEntryAction = createAction("/api/obligations/entries");
export const deleteObligationEntryAction = deleteAction("/api/obligations/entries");

/** Sets a category's (or with no category, the overall) monthly budget. */
export const setBudgetAction = formAction(async (form) => {
  await api("/api/budgets", { method: "PUT", json: form });
});
export const removeBudgetAction = deleteAction("/api/budgets");

export const createAccountAction = createAction("/api/accounts");
export const createAccountEventAction = createAction("/api/accounts/events");
export const createTransferAction = createAction("/api/accounts/transfers");
export const reconcileAccountAction = createAction("/api/accounts/reconcile");
export const saveExchangeRateAction = formAction(async (form) => {
  await api("/api/exchange-rates", { method: "PUT", json: form });
});

/** Stages a workbook and opens its preview. */
export const uploadWorkbookAction = formAction(async (_form, formData) => {
  const staged = await api<{ id: string; duplicate: boolean }>("/api/imports", { form: formData });
  return financePaths.importDetail(staged.id, staged.duplicate ? "?duplicate=1" : "");
});

export const commitImportAction = formAction(async (form) => {
  const id = recordId(form);
  await api(`/api/imports/${id}/commit`, { method: "POST" });
  return financePaths.importDetail(id, "?committed=1");
});
