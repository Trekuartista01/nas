import { z } from "zod";

/**
 * Field rules shared by every form. Checked on the SERVER (a browser check can be bypassed);
 * the same schemas can also give instant feedback in the browser.
 * Error messages are Albanian because they are shown to visitors.
 */

/** Empty optional inputs arrive as "" from the form; treat them as "not given". */
const emptyToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
export const optional = <T extends z.ZodType>(schema: T) => z.preprocess(emptyToUndefined, schema.optional());

/**
 * One-line fields must not contain line breaks or other control characters: they end up in
 * email headers (subject), where a line break could inject extra headers.
 */
const SINGLE_LINE = /^[^\p{Cc}]*$/u;
const singleLineError = { error: "This field must be a single line." };

export const name = z
  .string({ error: "Enter your name." })
  .trim()
  .min(2, { error: "Your name needs at least 2 letters." })
  .max(80, { error: "Your name is too long." })
  .regex(SINGLE_LINE, singleLineError);

export const email = z
  .string({ error: "Enter your email." })
  .trim()
  .toLowerCase()
  .min(1, { error: "Enter your email." })
  .max(254, { error: "Your email is too long." })
  .pipe(z.email({ error: "That email doesn't look right." }));

/**
 * Kosovo numbers (044 123 456, +383 44 123 456) and foreign ones for the diaspora (+49…, 0041…).
 * Spaces, dashes, dots and brackets are removed; the result is stored without them.
 */
export const phone = z
  .string({ error: "Enter your phone number." })
  .trim()
  .min(1, { error: "Enter your phone number." })
  .transform((v) => v.replace(/[\s\-./()]/g, ""))
  .pipe(
    z
      .string()
      .regex(/^(\+\d{7,15}|00\d{7,15}|0\d{7,10})$/, { error: "That phone number doesn't look right (e.g. 044 123 456)." }),
  );

export const message = z.string().trim().max(2000, { error: "Your message can be up to 2000 characters." });

/** Free-text short line (vehicle, plate, subject). */
export const shortText = (label: string, max = 120) =>
  z
    .string({ error: `Enter ${label}.` })
    .trim()
    .min(1, { error: `Enter ${label}.` })
    .max(max, { error: `${label[0].toUpperCase()}${label.slice(1)} is too long.` })
    .regex(SINGLE_LINE, singleLineError);

/** A model from our catalog (checked against the real list, so made-up slugs are refused). */
export const MODEL_NOT_FOUND = "Choose a model from the list.";

/**
 * Model picker value. Only the format is checked here (this file also runs in the browser);
 * the server action then checks the slug against the live catalog (lib/forms/actions.ts).
 */
export const modelSlug = z
  .string({ error: "Choose a model." })
  .trim()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: MODEL_NOT_FOUND })
  .max(120, { error: MODEL_NOT_FOUND });

/** Privacy consent checkbox: must be ticked. HTML checkboxes send "on". */
export const consent = z.preprocess(
  (v) => v === true || v === "on" || v === "true",
  z.literal(true, { error: "Please accept the privacy policy to continue." }),
);

/**
 * Spam trap: a field hidden from people (step 14). Real visitors leave it empty; bots fill it.
 * Any value fails validation and the submission is dropped.
 */
export const honeypot = z.preprocess((v) => (v == null ? "" : v), z.string().max(0, { error: "The submission was not accepted." }));

/* ───── Dates (showroom time zone, open Monday–Saturday) ───── */

const TIME_ZONE = "Europe/Belgrade"; // same as Kosovo
const MAX_DAYS_AHEAD = 90;

/** Today's date in Kosovo as YYYY-MM-DD (the server may run in another time zone). */
export function todayInKosovo(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Preferred appointment day: today up to 90 days ahead, not on Sunday. */
export const appointmentDate = z
  .string({ error: "Choose a date." })
  .pipe(z.iso.date({ error: "Choose a valid date." }))
  .refine((d) => d >= todayInKosovo(), { error: "The date can't be in the past." })
  .refine((d) => d <= addDays(todayInKosovo(), MAX_DAYS_AHEAD), { error: "Choose a date within the next 3 months." })
  .refine((d) => new Date(`${d}T12:00:00Z`).getUTCDay() !== 0, { error: "We're closed on Sundays. Please choose another day." });

