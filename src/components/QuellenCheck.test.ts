// Angepasst aus deutsch-recherche-referat-lesen: Meldungen (beitrag) und Modus quellenangabe.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import typenRaw from "../data/quellentypen.yaml?raw";
import themenRaw from "../data/quellenthemen.yaml?raw";
import meldungenRaw from "../data/meldungen.yaml?raw";
import angabenRaw from "../data/angaben.yaml?raw";
import type { Angabe } from "./Angabenbau.ts";
import { check, describe, generate, reason, solution, wrong, type Props } from "./QuellenCheck.ts";
import { FRAGEN, WERTE, urteilAus, type Quellentyp, type Text, type Thema } from "./Quellenbaukasten.ts";

const alle: Props = {
  themen: parse(themenRaw) as Thema[],
  quellentypen: parse(typenRaw) as Quellentyp[],
  meldungen: parse(meldungenRaw) as Text[],
  aktiv: "wer,wann,wozu,belege",
  typen: "beitrag",
  urteil: true,
};

test("Regel: verlässlich nur mit allen vier", () => {
  expect(urteilAus({ wer: "fach", wann: "passt", wozu: "informieren", belege: "genannt" })).toBe("verlaesslich");
  expect(urteilAus({ wer: "unbekannt", wann: "passt", wozu: "informieren", belege: "keine" })).toBe("nicht");
});

test("pruefen: Lösung richtig, falsche falsch, Rückmeldungen ohne Platzhalter", () => {
  for (let seed = 1; seed <= 300; seed++) {
    const task = generate(seed, alle);
    const q = task.quellen[0]!;
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    for (const f of FRAGEN)
      for (const w of WERTE[f]) {
        if (w === q.werte[f]) continue;
        const a = solution(task);
        a[f] = { wert: w, stelle: q.orte[f][0]! };
        expect(reason(task, a, alle)).not.toMatch(/[{}]|^r\./);
      }
    expect(describe(task, alle).task).toContain(q.frage);
  }
});

test("quellenangabe: Lösung richtig, umgedreht falsch", () => {
  const props: Props = {
    modus: "quellenangabe",
    angaben: parse(angabenRaw) as Angabe[],
    angabetexte: new Proxy({} as NonNullable<Props["angabetexte"]>, { get: (_, k) => String(k) }),
  };
  for (let seed = 1; seed <= 50; seed++) {
    const task = generate(seed, props);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(reason(task, wrong(task), props)).toBeTruthy();
  }
});
