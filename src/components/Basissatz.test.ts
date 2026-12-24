// Angepasst an diese App: Seite und Daten (Sachtexte statt Erzählungen).
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import raw from "../data/werkkarten.yaml?raw";
import page from "../zusammenfassen/basissatz.yaml?raw";
import {
  check,
  describe,
  generate,
  luecken,
  reason,
  satz,
  solution,
  wrong,
  type Props,
  type Texte,
} from "./Basissatz.ts";

const werke = parse(raw) as Props["werke"];
const blocks = (parse(page) as { blocks: { blocks: { component?: string; props?: { texte: Texte } }[] }[] }).blocks;
const texte = blocks.flatMap((s) => s.blocks ?? []).find((b) => b.component === "Basissatz")!.props!.texte;

test("Daten: Thema und Einzelheiten beginnen mit „um“, kein Eintrag doppelt", () => {
  for (const w of werke) {
    for (const t of [w.thema, ...w.details, w.falsch]) expect(t.startsWith("um ")).toBe(true);
    expect(new Set([w.thema, ...w.details, w.falsch]).size).toBe(4);
  }
  expect(new Set(werke.map((w) => w.titel)).size).toBe(werke.length);
});

test.each(["bauen", "pruefen"] as const)("%s: Lösung richtig, falsch falsch mit Rückmeldung", (modus) => {
  const props: Props = { werke, modus, texte };
  const befunde = new Set<string>();
  for (let seed = 1; seed <= 300; seed++) {
    const task = generate(seed, props);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(reason(task, wrong(task), props)).toBeDefined();
    expect(reason(task, solution(task), props)).toBeUndefined();
    expect(describe(task, props).task).toContain(werke.find((w) => w.id === task.werk)!.kurz);
    befunde.add(task.befund);
    if (modus === "bauen") {
      for (const l of luecken) {
        expect(task.optionen[l]).toContain(task.richtig[l]);
        expect(task.optionen[l]!.length).toBeGreaterThanOrEqual(4);
      }
    }
  }
  expect(befunde.size).toBe(modus === "bauen" ? 1 : 6);
});

test("Rückmeldung nennt die Einzelheit beim Thema, sonst die Angabe", () => {
  const props: Props = { werke, modus: "bauen", texte };
  const task = generate(1, props);
  const w = werke.find((x) => x.id === task.werk)!;
  expect(reason(task, { ...task.richtig, thema: w.details[0]! }, props)).toBe(texte.falschDetail);
  expect(reason(task, { ...task.richtig, thema: w.falsch }, props)).toBe(texte.falschThema);
  expect(reason(task, { ...task.richtig, jahr: "0" }, props)).toContain(texte.jahr);
});

test("Ein Satz ohne Angabe enthält sie nicht", () => {
  const w = werke[0]!;
  expect(satz(w, texte)).toContain(w.titel);
  expect(satz(w, texte, "titel")).not.toContain(w.titel);
  expect(satz(w, texte, "textsorte")).not.toContain(w.imSatz);
  expect(satz(w, texte, "autor")).not.toContain(w.autor);
  expect(satz(w, texte, "jahr")).not.toContain(w.jahr);
});
