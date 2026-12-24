import { describe, expect, it } from "vite-plus/test";
import { parse } from "yaml";
import {
  befund,
  check,
  generate,
  lesen,
  muster,
  ort,
  reason,
  solution,
  wrong,
  type Modus,
  type Props,
  type Stelle,
} from "./Zitierwerkstatt.ts";

import aufgabenRoh from "../data/zitate-bienen.yaml?raw";
import textRoh from "../texts/bienen.md?raw";
import texteRoh from "../data/zitat-texte.yaml?raw";
const text = textRoh.split(/^---$/m)[2] as string;
const aufgaben = parse(aufgabenRoh) as Stelle[];
const texte = parse(texteRoh) as { id: string; text: string }[];
const props = (modus: Modus): Props => ({ text, aufgaben, texte, modus });
const stelle = (id: string) => aufgaben.find((s) => s.id === id) as Stelle;

describe("Stellen", () => {
  it("jede Stelle steht genau einmal im Text, mit Kern und Fehlerwörtern", () => {
    for (const s of aufgaben) {
      const joined = text.split("\n").join(" ");
      expect(joined.split(s.zitat).length, s.id).toBe(2);
      expect(s.zitat, s.id).toContain(s.kern);
      expect(s.zitat, s.id).toContain(s.alt);
      expect(s.zitat, s.id).toContain(` ${s.stumm}`);
      if (s.woran) expect(s.zitat, s.id).toContain(s.woran);
      expect(ort(text, s.zitat).zeilen[0], s.id).toBeGreaterThan(0);
    }
  });
});

describe("check", () => {
  const modi: Modus[] = ["waehlen", "einbauen", "anpassen", "pruefen"];
  it("die Lösung besteht, eine falsche Antwort nicht, mit Rückmeldung", () => {
    for (const modus of modi)
      for (let seed = 1; seed <= 60; seed++) {
        const t = generate(seed, props(modus));
        expect(check(t, solution(t)), `${modus} ${seed} ${solution(t)}`).toBe(true);
        expect(check(t, wrong(t)), `${modus} ${seed}`).toBe(false);
        expect(reason(t, wrong(t), props(modus)), `${modus} ${seed}`).toBeTruthy();
      }
  });

  const s = stelle("richtung");
  const bef = (a: string, art?: "auslassen") => {
    const t = { ...generate(1, props("einbauen")), daten: s, stelle: s.id };
    if (art) Object.assign(t, { modus: "anpassen", daten: { ...s, art } });
    return check(t, a) ? "" : reason(t, a, props("einbauen"));
  };
  const richtig = muster({ text }, s);
  it("nimmt Varianten an", () => {
    expect(bef(richtig)).toBe("");
    expect(bef(richtig.replace("„", "»").replace("“", "«").replace("Z.", "Zeile"))).toBe("");
    expect(bef(richtig.replace("„", '"').replace("“", '"'))).toBe("");
    const [von, bis] = ort(text, s.zitat).zeilen;
    expect(bef(richtig.replace(/\(Z.*\)/, `(Z. ${von}-${bis})`))).toBe("");
    // ein längeres Zitat mit dem Kern ist auch richtig
    expect(bef(`„steht für die Richtung zum Ziel, bezogen auf die Sonne“ (Z. ${bis - 1} f.)`)).toBe("");
  });
  it("nennt den Fehler", () => {
    expect(bef(richtig.replace("„", "").replace("“", ""))).toContain("Anführungszeichen");
    expect(bef(richtig.replace(" geraden", ""))).toContain("fehlt etwas");
    expect(bef(richtig.replace("Sonne", "Erde"))).toContain("Erde");
    expect(bef(richtig.replace(/\(Z.*\)/, "(Z. 1)"))).toContain("Zeilenangabe");
    expect(bef(richtig.replace(/ \(Z.*\)/, ""))).toContain("fehlt");
    expect(bef("„Die Richtung des geraden Laufs“ (Z. 14)")).toContain("belegt");
    expect(bef(richtig.replace(" geraden", " …"))).toContain("nichts weglassen");
    expect(bef(richtig.replace(/\(Z.*\)/, "(Z. 11/12)"))).toContain("andere Form");
    expect(bef(`Sie schreibt ${richtig}`)).toContain("keine weiteren Wörter");
  });
  it("bietet keine Stelle an, die dieselbe Aussage stützt", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const t = generate(seed, props("waehlen"));
      const nicht = (stelle(t.stelle).aehnlich ?? "").split(",");
      expect(t.angebote.filter((a) => nicht.includes(a))).toEqual([]);
      expect(t.angebote).toHaveLength(4);
    }
  });
  it("liest Klammern und halbe Zeichen", () => {
    const i = stelle("beobachtung");
    const t = { ...generate(1, props("anpassen")), daten: i, stelle: i.id };
    expect(check(t, muster({ text }, i, "innen"))).toBe(true);
    expect(check(t, muster({ text }, i, "innen").replaceAll("‚", "„").replaceAll("‘", "“"))).toBe(false);
    expect(lesen("„a [...] b“ (Z. 3 f.)").zeile).toEqual({ von: 3, bis: 4 });
  });
});

it("angepasster Anfangsbuchstabe gilt, runde Klammern und fehlendes Komma nicht", () => {
  const text = "Sie tanzt vor den anderen.\nEr zeigt den Weg, bezogen auf die Sonne.";
  const s = { id: "a", zitat: "Er zeigt den Weg, bezogen auf die Sonne.", aussage: "", kern: "den Weg" };
  expect(befund({ text }, s, undefined, "„[e]r zeigt den Weg, bezogen auf die Sonne“ (Z. 2)")).toBeUndefined();
  expect(befund({ text }, s, undefined, "„Er zeigt den Weg bezogen auf die Sonne“ (Z. 2)")?.grund).toBe("satzzeichen");
  expect(befund({ text }, s, "auslassen", "„Er zeigt den Weg (…)“ (Z. 2)")?.grund).toBe("rundeKlammern");
});

it("ein zusätzliches Komma vor einer Auslassung oder Ergänzung zählt, runde Klammern gelten nicht", () => {
  const text = "Er erhielt 1973 gemeinsam den Preis.";
  const s = { id: "a", zitat: text, aussage: "", kern: "den Preis", woran: "gemeinsam" };
  expect(befund({ text }, s, "auslassen", "„Er erhielt 1973, […] den Preis“ (Z. 1)")?.grund).toBe("satzzeichen");
  expect(befund({ text }, s, undefined, "„Er (der Forscher) erhielt 1973 gemeinsam den Preis“ (Z. 1)")?.grund).toBe(
    "rundeKlammern",
  );
});
