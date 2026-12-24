import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import { check, generate, reason, solution, wrong, type Props } from "./Ordnen.ts";

const dateien = import.meta.glob("../data/ordnen*.yaml", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;
const texte: Props["texte"] = {
  frage: "Ordne.",
  hoch: "hoch",
  runter: "runter",
  falsch: "„{karte}“ {hinweis}",
  unbeantwortet: "Ordne.",
};

test("Runden: gemischt nie richtig, Lösung richtig, falsch falsch", () => {
  for (const raw of Object.values(dateien)) {
    const runden = parse(raw) as Props["runden"];
    for (const r of runden) {
      expect(new Set(r.saetze.map((s) => s.id)).size, r.id).toBe(r.saetze.length);
      const props: Props = { runden, auswahl: r.id, texte };
      for (let seed = 1; seed <= 100; seed++) {
        const task = generate(seed, props);
        expect(check(task, task.saetze), r.id).toBe(false);
        expect(check(task, solution(task))).toBe(true);
        expect(check(task, wrong(task))).toBe(false);
        expect(reason(task, wrong(task), props)).toBeDefined();
      }
    }
  }
});
