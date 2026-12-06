import { createStore, useStore } from "@/lib/external-store";

/** Errors from form actions, shown above the page until dismissed. */
export type Notice = { id: number; message: string };

const notices = createStore<Notice[]>([]);
let nextId = 1;

export function notifyError(message: string) {
  notices.set([...notices.get(), { id: nextId++, message }]);
}

export function dismissNotice(id: number) {
  notices.set(notices.get().filter((notice) => notice.id !== id));
}

export function clearNotices() {
  if (notices.get().length) notices.set([]);
}

export const useNotices = () => useStore(notices);
