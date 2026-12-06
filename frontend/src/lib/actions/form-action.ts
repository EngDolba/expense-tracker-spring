import type { NavigateOptions } from "react-router";
import { api, errorMessage, formJson } from "@/lib/api";
import { navigate } from "@/lib/navigation";
import { notifyError } from "@/lib/notices";
import { queryClient } from "@/lib/query-client";

export type FormValues = Record<string, string | null>;

/** After any change every loaded page refetches: the pages are few and small. */
export const refreshAll = () => queryClient.invalidateQueries();

/**
 * Opens `to` once the running form transition has ended. React keeps the
 * current page on screen until then, so navigating earlier would change the
 * URL under the old page.
 */
export function openWhenDone(to: string, options?: NavigateOptions) {
  setTimeout(() => navigate(to, options), 0);
}

/**
 * A React form action over the API. A failure is shown above the page rather
 * than thrown; afterwards every page refetches and the path the action
 * returned, if any, is opened.
 */
export function formAction(run: (form: FormValues, formData: FormData) => Promise<string | void>) {
  return async (formData: FormData) => {
    const next = await run(formJson(formData), formData).catch((error: unknown) => {
      notifyError(errorMessage(error));
    });
    await refreshAll();
    if (next) openWhenDone(next);
  };
}

/** The id the form posts for the record it acts on. */
export function recordId(form: FormValues) {
  if (!form.id) throw new Error("The form did not say which record it is for.");
  return form.id;
}

export const createAction = (path: string) =>
  formAction(async (form) => {
    await api(path, { json: form });
  });

export const updateAction = (path: string) =>
  formAction(async (form) => {
    await api(`${path}/${recordId(form)}`, { method: "PUT", json: form });
  });

export const deleteAction = (path: string) =>
  formAction(async (form) => {
    await api(`${path}/${recordId(form)}`, { method: "DELETE" });
  });

export const archiveAction = (path: string) =>
  formAction(async (form) => {
    await api(`${path}/${recordId(form)}/archive`, { method: "POST" });
  });
