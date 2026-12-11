/**
 * Search synonym groups for the catalog (/models).
 *
 * Each item is tagged with group ids; every word in a tagged group then finds that item.
 * Write terms in any form: accents, case, hyphens and spaces are normalised away
 * (so "kaskë", "kaske", "KASKA" are the same). Albanian (standard + Gheg/Kosovo usage),
 * English, and common misspellings all belong here. Add freely: more words = more hits.
 */
export const SYNONYMS: Record<string, string[]> = {
  /* ───── Vehicle types ───── */
  // Everyday words for any vehicle we sell: in Kosovo "motorr" covers scooters and ATVs too.
  vehicle: [
    "motor", "motorr", "motorra", "motorë", "motori", "motorat", "motoret", "moto", "mottor", "motorrr",
    "mjet", "mjete", "mjeti", "automjet", "vehicle", "vehicles",
  ],
  // Specifically motorcycles (not scooters / ATVs).
  motorcycle: [
    "motocikletë", "motocikleta", "motocikel", "motoçikletë", "motorcycle", "motorcycles", "motorbike", "motorbikes", "bike", "bikes",
  ],
  sport: [
    "sport", "sporte", "sportiv", "sportive", "supersport", "super sport", "sport bike", "sportbike", "racing", "race",
    "garë", "gara", "pistë", "pista", "track", "naked", "streetfighter", "street", "rr", "i shpejtë", "shpejt", "fast",
  ],
  dirt: [
    "dirt", "dirt bike", "dirtbike", "enduro", "endur", "cross", "kros", "motocross", "motokros", "mx", "terren", "terrenor",
    "off road", "offroad", "jashtë rrugës", "mal", "male", "trail", "scrambler", "baltë", "pluhur",
  ],
  scooter: [
    "skuter", "skuterë", "skutera", "skuteri", "skuterat", "skuterin", "scooter", "scooters", "scoter", "skooter", "skutter",
    "vespa", "vespë", "maxi scooter", "maxiscooter", "maxi skuter", "qytet", "qytetit", "city", "urban",
  ],
  atv: [
    "atv", "atvs", "atv-ja", "quad", "quads", "kuad", "kuadër", "quadbike", "quad bike", "kuadricikël", "kuadricikel",
    "katër rrota", "kater rrota", "katërrrotësh", "4 rrota", "4rrota", "4x4", "four wheeler", "utility", "fermë", "ferme",
  ],

  /* ───── Licence ───── */
  "licence-am": ["am", "patenta am", "kategoria am", "pa patentë", "pa patente", "moped", "mopedë", "për 16 vjeç", "16 vjeç"],
  "licence-a1": ["a1", "patenta a1", "kategoria a1", "për 16 vjeç"],
  "licence-a2": ["a2", "patenta a2", "kategoria a2", "35kw", "35 kw"],
  "licence-a": ["patenta a", "kategoria a", "full licence", "big bike"],

  /* ───── Brands ───── */
  "brand-nas": ["nas", "nas moto", "nasmoto"],
  "brand-zontes": ["zontes", "zonte", "zontez", "zontess", "zonetes"],
  "brand-mrz": ["mrz", "m r z", "mr z"],
  "brand-dazzle": ["dazzle", "dazle", "dazel", "dazzel", "dasle", "dezzle"],
  "brand-qjmotor": ["qjmotor", "qj motor", "qj", "q j", "qjmoto", "qj moto", "qiangjiang", "kjmotor", "qjmotors"],

  /* ───── Misc ───── */
  new: ["e re", "i ri", "të reja", "te reja", "të rejat", "te rejat", "të rinj", "risi", "new", "latest", "2025", "2026"],
};
