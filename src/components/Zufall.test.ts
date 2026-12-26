// Verteilung der richtigen Antwort über alle Einzelwahlfragen der App (gemeinsame Regeln des Epics, Nachtrag 5; kopiert von E10): Die Runtime
// mischt die Optionen je Frage fest; die richtige darf weder oft an derselben Stelle stehen noch meist die längste sein.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import { choiceOrder } from "../../node_modules/@lernapps/app-templates/runtime/shared/questions/question.ts";

interface Block {
  type: string;
  id: string;
  options?: { text: string; correct?: boolean }[];
  pairs?: unknown[];
}
const seiten = import.meta.glob("../*/*.yaml", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;
const fragen = Object.entries(seiten)
  .filter(([pfad]) => !pfad.startsWith("../data/"))
  .flatMap(([, raw]) => (parse(raw) as { blocks?: { blocks?: Block[] }[] }).blocks ?? [])
  .flatMap((abschnitt) => abschnitt.blocks ?? [])
  .filter((b) => b.type === "single-choice");

test("jede Einzelwahlfrage hat vier Optionen und genau eine richtige", () => {
  expect(fragen.length).toBeGreaterThanOrEqual(1); // wird mit den Seiten angehoben
  for (const f of fragen) {
    expect(f.options?.length, f.id).toBe(4);
    expect(f.options?.filter((o) => o.correct).length, f.id).toBe(1);
  }
});

test("keine Stelle überwiegt", () => {
  const stellen = [0, 0, 0, 0];
  for (const f of fragen) {
    const richtig = f.options!.findIndex((o) => o.correct);
    stellen[choiceOrder(4, f.id).indexOf(richtig)]! += 1;
  }
  console.log("Stellen der richtigen Antwort:", stellen.join(" "), "von", fragen.length);
  for (const n of stellen) {
    expect(n).toBeGreaterThanOrEqual(Math.floor(fragen.length * 0.12));
    expect(n).toBeLessThanOrEqual(Math.ceil(fragen.length * 0.4));
  }
});

test("die richtige Antwort verrät sich nicht durch ihre Länge", () => {
  const laengste = fragen.filter((f) => {
    const richtig = f.options!.find((o) => o.correct)!.text.length;
    return f.options!.every((o) => o.correct || richtig > o.text.length + 3);
  });
  console.log("Richtige Antwort deutlich am längsten:", laengste.map((f) => f.id).join(", "));
  expect(laengste.length).toBeLessThanOrEqual(Math.floor(fragen.length * 0.25));
});

// Auch knapp am längsten zählt: Wer immer die längste wählt, soll damit nicht besser fahren als beim Raten.
test("die richtige Antwort ist nicht öfter die längste, als der Zufall erwarten lässt", () => {
  const laengste = fragen.filter((f) => {
    const richtig = f.options!.find((o) => o.correct)!.text.length;
    return f.options!.every((o) => o.correct || richtig > o.text.length);
  });
  expect(laengste.length).toBeLessThanOrEqual(Math.floor(fragen.length * 0.25));
});
