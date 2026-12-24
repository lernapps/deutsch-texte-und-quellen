// K-02: Kopie aus lernapps/deutsch-medien-entdecken, die App zeigt die vier Fragen ohne Wachstum.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import checkfragen from "../data/checkfragen.yaml?raw";

const fragen = parse(checkfragen) as { nr: number; kapitel: number; text: string; hinweis: string }[];

test("die vier Fragen stehen in der Reihenfolge Wer, Wann, Wozu, Belege", () => {
  expect(fragen.map((f) => f.nr)).toEqual([1, 2, 3, 4]);
  for (const f of fragen) expect(f.hinweis.length).toBeGreaterThan(10);
});
