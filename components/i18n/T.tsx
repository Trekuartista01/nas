import type { ReactNode } from "react";

/**
 * The site is English only (client, Dec 2026). The SQ | EN switch is gone; <T> keeps its old
 * `sq` / `en` props so existing copy compiles, but renders only the English. New copy can be plain text.
 */
export default function T({ en }: { sq?: ReactNode; en: ReactNode }) {
  return <>{en}</>;
}
