import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import { check, describe, generate, reason, solution, wrong, type Props } from "./Sortieren.ts";

const dateien = import.meta.glob("../data/sortieren*.yaml", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const texte: Props["texte"] = {
  karte: "Wohin?",
  falsch: "„{karte}“ passt nicht zu {gewaehlt}. {hinweis}",
  unbeantwortet: "Wähle.",
  grenzfall: "Grenzfälle",
};

test("Runden: jede Karte kennt ihr Fach, Kennungen sind eindeutig, Lösung richtig, falsch falsch", () => {
  for (const raw of Object.values(dateien)) {
    const runden = parse(raw) as Props["runden"];
    for (const r of runden) {
      const faecher = r.faecher.map((f) => f.id);
      expect(
        r.karten.every((k) => faecher.includes(k.fach)),
        r.id,
      ).toBe(true);
      expect(new Set(r.karten.map((k) => k.id)).size, r.id).toBe(r.karten.length);
      const props: Props = { runden, auswahl: r.id, anzahl: 6, texte };
      for (let seed = 1; seed <= 100; seed++) {
        const task = generate(seed, props);
        expect(check(task, solution(task))).toBe(true);
        expect(check(task, wrong(task))).toBe(false);
        expect(reason(task, wrong(task), props)).toMatch(/passt nicht/);
        expect(describe(task, props).solution).toContain("→");
      }
    }
  }
});
