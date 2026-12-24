import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import raw from "../data/angaben.yaml?raw";
import { angabeText, baueAufgabe, grund, stimmt, type Angabe, type AngabeTexte } from "./Angabenbau.ts";

const angaben = parse(raw) as Angabe[];
const texte = new Proxy({} as AngabeTexte, { get: (_, k) => String(k) });

test("die richtige Folge besteht, jede andere nicht, mit Rückmeldung", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const a = baueAufgabe(seed, angaben);
    expect(stimmt(a, a.folge)).toBe(true);
    expect(grund(a, a.folge, texte)).toBeUndefined();
    expect(stimmt(a, a.folge.slice(1))).toBe(false);
    expect(grund(a, a.folge.slice(0, -1), texte)).toBe("fehlt");
    expect(grund(a, [...a.folge, "fremd1"], texte)).toBe("fremd");
    expect(new Set(a.bausteine.map((b) => b.id)).size).toBe(a.bausteine.length);
  }
});

test("die Angaben haben die Form der App", () => {
  for (const q of angaben) {
    const t = angabeText(q);
    if (q.art === "buch") expect(t).toMatch(/^[^,]+, [^:]+: .+\. .+: .+ \d{4}, S\. \d+\.$/);
    else expect(t).toMatch(/^.+: .+\. \S+ \(Abruf: \d\d\.\d\d\.\d{4}\)\.$/);
  }
});
