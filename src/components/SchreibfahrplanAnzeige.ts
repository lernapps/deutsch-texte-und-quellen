// Kopie in lernapps/deutsch-schule-und-beruf (E27) aus lernapps/deutsch-sachlich-schreiben (E20, work, Commit b65d70c): src/components/SchreibfahrplanAnzeige.ts.
// Kopie in lernapps/deutsch-sachlich-schreiben (E20) aus deutsch-vortragen-und-szenen-spielen (work, Commit 177e8c9), Code unverändert: src/components/SchreibfahrplanAnzeige.ts.
// Herkunft: lernapps/deutsch-maerchen-fabeln-sagen (Commit 5ca4f5c), src/components/SchreibfahrplanAnzeige.ts (K-01, Anzeige).
// Die Haltestellen der Anzeige: in ihrer Reihenfolge 1 bis 4, die aktive markiert.

export interface Halt {
  nr: number;
  name: string;
  frage: string;
  aktiv: boolean;
}

export function anzeigeHalte(
  stationen: readonly { nr: number; name: string; frage: string }[],
  aktiv?: number,
): Halt[] {
  return [...stationen].sort((a, b) => a.nr - b.nr).map((s) => ({ ...s, aktiv: s.nr === aktiv }));
}
