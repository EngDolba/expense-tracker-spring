import { api } from "@/lib/api";
import { createAction, deleteAction, formAction, recordId, archiveAction, updateAction } from "@/lib/actions/form-action";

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
  return `/imports/${staged.id}${staged.duplicate ? "?duplicate=1" : ""}`;
});

export const commitImportAction = formAction(async (form) => {
  const id = recordId(form);
  await api(`/api/imports/${id}/commit`, { method: "POST" });
  return `/imports/${id}?committed=1`;
});
