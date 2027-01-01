// Unsaved text kept on this device, one entry per item (a social post, a newsletter). Written on every change, so
// closing the editor, losing the connection, a failed save or iOS ending the page never loses typed text. Cleared once
// the server has the same text, or the user discards it.
//
// `base` is the server's updated_at when the editing started. If the server has moved on since, the local copy is never
// applied by itself: the editor shows the server's text and offers the local one (kept under ":old" meanwhile).

export interface Backup<T> {
  data: T;
  base: string | null;
  at: number;
}

const PRE = "adm_writer_v1:";
const key = (scope: string, id: string, old: boolean) => `${PRE}${scope}:${id}${old ? ":old" : ""}`;

export function readBackup<T>(scope: string, id: string, old = false): Backup<T> | null {
  try {
    const b = JSON.parse(localStorage.getItem(key(scope, id, old)) ?? "null") as Backup<T> | null;
    return b && typeof b === "object" && b.data != null ? b : null;
  } catch {
    return null;
  }
}

/** False when the browser wouldn't store it (private mode, full storage), so the editor can say so. */
export function writeBackup<T>(scope: string, id: string, b: Backup<T>, old = false): boolean {
  try {
    localStorage.setItem(key(scope, id, old), JSON.stringify(b));
    return true;
  } catch {
    return false;
  }
}

export function clearBackup(scope: string, id: string, old = false) {
  try {
    localStorage.removeItem(key(scope, id, old));
  } catch {
    /* nothing stored */
  }
}

const ms = (s: string | null | undefined) => (s ? new Date(s).getTime() : 0);
/** Has the server's copy changed since this backup was started? */
export const isStale = (b: Backup<unknown>, serverUpdatedAt: string | null | undefined) =>
  ms(b.base) !== ms(serverUpdatedAt);
