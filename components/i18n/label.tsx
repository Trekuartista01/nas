import type { ReactNode } from "react";
import type { Copy } from "@/lib/i18n";

/** A label: a plain string, or old two-language copy ({ sq, en }) of which only the English is used. */
export type Label = string | Copy;

/** Render a label: a string as is, { sq, en } as its English. */
export function labelNode(l: Label): ReactNode {
  return typeof l === "string" ? l : l.en;
}

/** A label as plain text (for alt, aria-label, <option>). The site is English only; `lang` is ignored. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function labelText(l: Label, _lang?: "sq" | "en"): string {
  return typeof l === "string" ? l : l.en;
}
