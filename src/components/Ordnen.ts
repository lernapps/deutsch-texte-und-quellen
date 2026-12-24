// Kopie in lernapps/deutsch-sachlich-schreiben (E20) aus deutsch-schreiben-planen-beschreiben (work, Commit 006c1c7), Code unverändert: src/components/Ordnen.ts.
// Die Logik von Ordnen.vue: Sätze in eine Reihenfolge bringen. Zuerst gebaut in
// lernapps/deutsch-schreiben-planen-beschreiben (E10, lernapps/apps#1485). Wer kopiert, nennt diese Herkunft.
//
// Eine Runde hat Sätze mit einem `platz`. Sätze mit gleichem Platz dürfen ihre Stellen tauschen; jede solche Folge
// gilt als richtig. Die Aufgabe zeigt die Sätze gemischt, nie in einer richtigen Folge. Antwort: die Kennungen der
// Sätze in der gewählten Folge.

import { fuellen, mischen, zufall } from "./Zufall.ts";

export interface Satz {
  /** @verbatim */
  id: string;
  text: string;
  /** Der Platz in der Folge; gleiche Zahl: diese Sätze dürfen tauschen. */
  platz: number;
  /** Die Frage, die hilft, wenn der Satz zu früh steht, ohne die Lösung zu nennen. */
  hinweis: string;
}

export interface Runde {
  /** @verbatim */
  id: string;
  auftrag: string;
  saetze: Satz[];
}

export interface Texte {
  frage: string;
  hoch: string;
  runter: string;
  /** Rückmeldung mit {karte} und {hinweis}. */
  falsch: string;
  unbeantwortet: string;
}

export interface Props {
  runden: Runde[];
  /** Die Runden dieser Übung, durch Komma getrennt; leer: alle. @verbatim */
  auswahl?: string | undefined;
  texte: Texte;
}

export interface Task {
  runde: string;
  /** Die Sätze, wie sie gezeigt werden. */
  saetze: string[];
  platz: Record<string, number>;
}

export type Answer = string[];

export function rundeVon(props: Props, id: string): Runde | undefined {
  return props.runden.find((r) => r.id === id);
}

/** Der Kartentext als Zitat im Satz: ohne Schlusspunkt. */
export const zitat = (text: string) => text.replace(/\.$/, "");

/** Stehen die Plätze in aufsteigender Folge? Sätze mit gleichem Platz dürfen beliebig stehen. */
export function geordnet(platz: Record<string, number>, folge: string[]): boolean {
  return folge.every((id, i) => i === 0 || (platz[folge[i - 1] as string] ?? 0) <= (platz[id] ?? 0));
}

export function generate(seed: number, props: Props): Task {
  const next = zufall(seed);
  const nur = (props.auswahl ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const runden = nur.length === 0 ? props.runden : props.runden.filter((r) => nur.includes(r.id));
  const runde = runden[Math.floor(next() * runden.length)] as Runde;
  const platz = Object.fromEntries(runde.saetze.map((s) => [s.id, s.platz]));
  const ids = runde.saetze.map((s) => s.id);
  let saetze = mischen(ids, next);
  for (let versuch = 0; versuch < 20 && geordnet(platz, saetze); versuch++) saetze = mischen(ids, next);
  if (geordnet(platz, saetze)) saetze = [...ids].reverse();
  return { runde: runde.id, saetze, platz };
}

export function check(task: Task, answer: Answer | undefined): boolean {
  if (!Array.isArray(answer)) return false;
  const jede = answer.length === task.saetze.length && task.saetze.every((id) => answer.includes(id));
  return jede && geordnet(task.platz, answer);
}

export function solution(task: Task): Answer {
  return [...task.saetze].sort((a, b) => (task.platz[a] ?? 0) - (task.platz[b] ?? 0));
}

export function wrong(task: Task): Answer {
  return [...task.saetze];
}

export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  if (!Array.isArray(answer)) return undefined;
  // Der erste Satz, vor dem noch ein Satz mit früherem Platz fehlt, steht zu früh.
  const zuFrueh = answer.find((id, i) =>
    answer.slice(i + 1).some((spaeter) => (task.platz[spaeter] ?? 0) < (task.platz[id] ?? 0)),
  );
  if (zuFrueh === undefined) return undefined;
  const satz = rundeVon(props, task.runde)?.saetze.find((s) => s.id === zuFrueh);
  return fuellen(props.texte.falsch, { karte: zitat(satz?.text ?? zuFrueh), hinweis: satz?.hinweis ?? "" });
}

export function unanswered(props: Props, _lang?: string): string {
  return props.texte.unbeantwortet;
}

export function describe(task: Task, props: Props, _lang?: string): { task: string; solution: string } {
  const runde = rundeVon(props, task.runde);
  const text = (id: string) => runde?.saetze.find((s) => s.id === id)?.text ?? id;
  return {
    task: [runde?.auftrag ?? "", "", ...task.saetze.map((id) => `- ${text(id)}`)].join("\n"),
    solution: solution(task)
      .map((id, i) => `${i + 1}. ${text(id)}`)
      .join("\n"),
  };
}

export const about = {
  task: "Unter einem Auftrag stehen Sätze in falscher Reihenfolge. Das Kind verschiebt sie mit den Knöpfen „nach oben“ und „nach unten“. Dann drückt es „Prüfen“.",
  answer: "Die Sätze in der gewählten Reihenfolge.",
  correct: "Richtig, wenn die Folge passt; Sätze auf gleichem Platz dürfen tauschen.",
  mistakes: ["Einen Satz zu früh gestellt, weil ein Signalwort oder der Ablauf übersehen wurde."],
};
