// Kopie in lernapps/deutsch-schule-und-beruf (E27) aus lernapps/deutsch-sachlich-schreiben (E20, work, Commit b65d70c): src/components/Schreibfahrplan.test.ts.
// Kopie in lernapps/deutsch-sachlich-schreiben (E20) aus deutsch-vortragen-und-szenen-spielen (work, Commit 177e8c9): src/components/Schreibfahrplan.test.ts (K-01).
import { expect, test } from "vite-plus/test";
import { check, describe, generate, reason, solution, wrong, type Props, type Schreibform } from "./Schreibfahrplan.ts";

const fabel: Schreibform = {
  id: "fabel",
  name: "Fabel",
  checkliste: ["Handeln Tiere wie Menschen?", "Folgt die Lehre aus der Handlung?"],
  auftraege: [{ id: "a1", anlass: "Lesewettbewerb", adressat: "die Klasse", schreibform: "Fabel" }],
  karten: [
    { id: "k1", text: "Ich überlege, wer meine Fabel lesen soll.", stationen: [1] },
    { id: "k2", text: "Ich wähle zwei Tiere und ihre Eigenschaft.", stationen: [2] },
    { id: "k3", text: "Ich schreibe die Rede und Gegenrede auf.", stationen: [3] },
    { id: "k4", text: "Ich prüfe, ob die Lehre zur Handlung passt.", stationen: [4] },
    { id: "k5", text: "Ich lese meinen Text zur Probe laut vor.", stationen: [3, 4] },
    { id: "k6", text: "Ich lege die Lehre fest.", stationen: [2] },
  ],
};

const texte: Props["texte"] = {
  aufgabe: "An welche Station gehört jede Karte?",
  anlass: "Anlass",
  adressat: "Adressat",
  schreibform: "Schreibform",
  stationen: [
    { nr: 1, name: "Ziel und Adressat", frage: "Für wen schreibe ich, und wozu?" },
    { nr: 2, name: "Plan", frage: "Welche Ideen brauche ich?" },
    { nr: 3, name: "Schreiben", frage: "Wie sage ich meinen Plan in Sätzen?" },
    { nr: 4, name: "Überarbeiten", frage: "Erfüllt mein Text jede Frage der Checkliste?" },
  ],
  vorrat: "Karten",
  station: "Station {nr}, {name}, {n} Karten",
  leer: "hier ablegen",
  gelegt: "„{karte}“ liegt an Station {ziel}",
  zurueck: "„{karte}“ liegt wieder unten",
  falsch: "„{karte}“ gehört zu Station {nr}, {name}: {frage}",
  unbeantwortet: "Leg jede Karte an eine Station.",
};

const props: Props = { schreibformen: [fabel], anzahl: 5, texte };

test("viele Startwerte: alle vier Stationen kommen vor, Lösung richtig, falsch falsch", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const task = generate(seed, props);
    expect(task.karten.length).toBe(5);
    expect(new Set(task.karten.flatMap((id) => task.richtig[id] ?? [])).size).toBe(4);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(reason(task, wrong(task), props)).toMatch(/gehört zu Station/);
    expect(check(task, undefined)).toBe(false);
  }
});

test("eine Karte mit zwei Stationen gilt an beiden", () => {
  const task = { form: "fabel", auftrag: "a1", karten: ["k5"], richtig: { k5: [3, 4] } };
  expect(check(task, { k5: 3 })).toBe(true);
  expect(check(task, { k5: 4 })).toBe(true);
  expect(check(task, { k5: 2 })).toBe(false);
  expect(describe(task, props, "de").solution).toContain("3 Schreiben oder 4 Überarbeiten");
});
