"use client";

import { useCallback } from "react";

/**
 * The site is English only (client, Dec 2026). These helpers stay so existing calls compile:
 * `useLang()` is always "en" and `t(sq, en)` always returns the English.
 */
export type Lang = "sq" | "en";

export function useLang(): Lang {
  return "en";
}

/** `t("Mbyll", "Close")` → "Close". */
export function useT() {
  return useCallback((_sq: string, en: string) => en, []);
}
