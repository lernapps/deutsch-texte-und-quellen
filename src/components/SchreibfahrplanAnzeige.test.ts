// Kopie in lernapps/deutsch-schule-und-beruf (E27) aus lernapps/deutsch-sachlich-schreiben (E20, work, Commit b65d70c): src/components/SchreibfahrplanAnzeige.test.ts.
// Kopie in lernapps/deutsch-sachlich-schreiben (E20) aus deutsch-vortragen-und-szenen-spielen (work, Commit 177e8c9): src/components/SchreibfahrplanAnzeige.test.ts (K-01).
import { expect, test } from "vite-plus/test";
import { anzeigeHalte } from "./SchreibfahrplanAnzeige.ts";

test("vier Haltestellen in ihrer Reihenfolge, nur die aktive markiert", () => {
  const halte = anzeigeHalte(
    [
      { nr: 3, name: "Schreiben", frage: "c" },
      { nr: 1, name: "Ziel und Adressat", frage: "a" },
      { nr: 4, name: "Überarbeiten", frage: "d" },
      { nr: 2, name: "Plan", frage: "b" },
    ],
    2,
  );
  expect(halte.map((h) => h.nr)).toEqual([1, 2, 3, 4]);
  expect(halte.filter((h) => h.aktiv).map((h) => h.name)).toEqual(["Plan"]);
  expect(anzeigeHalte([{ nr: 1, name: "x", frage: "y" }]).some((h) => h.aktiv)).toBe(false);
});
