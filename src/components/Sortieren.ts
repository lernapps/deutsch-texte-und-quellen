// Kopie in lernapps/deutsch-sachlich-schreiben (E20) aus deutsch-schreiben-planen-beschreiben (work, Commit 006c1c7), Code unverändert: src/components/Sortieren.ts.
// Die Logik von Sortieren.vue: Karten in Fächer legen. Zuerst gebaut in lernapps/deutsch-schreiben-planen-beschreiben
// (E10, lernapps/apps#1485). Wer kopiert, nennt diese Herkunft; Runden, Karten und Texte sind Daten.
//
// Eine Runde hat Fächer (mit Leitfrage) und einen Vorrat an Karten. Eine Aufgabe zieht daraus `anzahl` Karten: aus
// jedem Fach mindestens eine (wenn die Zahl reicht) und mindestens einen Grenzfall, eine Karte, die leicht ins falsche
// Fach rutscht. Antwort: je Karte die Kennung eines Fachs.

import { fuellen, mischen, zufall } from "./Zufall.ts";

export interface Fach {
  /** @verbatim */
  id: string;
  name: string;
}

export interface Karte {
  /** @verbatim */
  id: string;
  text: string;
  /** Die Kennung des richtigen Fachs. @verbatim */
  fach: string;
  /** Die Frage, die bei falschem Fach hilft, ohne die Lösung zu nennen. */
  hinweis: string;
  /** Nur bei Grenzfällen: die Erklärung, die nach einer richtigen Antwort erscheint. */
  grenzfall?: string | undefined;
}

export interface Runde {
  /** @verbatim */
  id: string;
  /** Der Auftrag der Runde, mit dem Anlass. */
  auftrag: string;
  faecher: Fach[];
  karten: Karte[];
}

export interface Texte {
  /** Vor der ersten Karte, z. B. „Wohin gehört jede Karte?“ */
  karte: string;
  /** Rückmeldung mit {karte}, {gewaehlt}, {hinweis}, {n} (Zahl der falschen Karten). */
  falsch: string;
  unbeantwortet: string;
  /** Überschrift der Erklärungen zu den Grenzfällen. */
  grenzfall: string;
}

export interface Props {
  runden: Runde[];
  /** Die Runden dieser Übung, durch Komma getrennt; leer: alle. @verbatim */
  auswahl?: string | undefined;
  /** Zahl der Karten je Aufgabe. */
  anzahl?: number | undefined;
  texte: Texte;
}

export interface Task {
  runde: string;
  karten: string[];
  richtig: Record<string, string>;
}

export type Answer = Record<string, string>;

/** Der Kartentext als Zitat im Satz: ohne Schlusspunkt (Amtliches Regelwerk: Der Punkt fällt, wenn der Satz weitergeht). */
export const zitat = (text: string) => text.replace(/\.$/, "");

export function rundeVon(props: Props, id: string): Runde | undefined {
  return props.runden.find((r) => r.id === id);
}

export function generate(seed: number, props: Props): Task {
  const next = zufall(seed);
  const nur = (props.auswahl ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const runden = nur.length === 0 ? props.runden : props.runden.filter((r) => nur.includes(r.id));
  const runde = runden[Math.floor(next() * runden.length)] as Runde;
  const n = Math.min(runde.karten.length, props.anzahl ?? 6);
  const vorrat = mischen(runde.karten, next);
  const wahl: Karte[] = [];
  const nimm = (k: Karte | undefined) => {
    if (k !== undefined && wahl.length < n && !wahl.includes(k)) wahl.push(k);
  };
  nimm(vorrat.find((k) => k.grenzfall !== undefined));
  for (const f of mischen(runde.faecher, next)) {
    if (!wahl.some((k) => k.fach === f.id)) nimm(vorrat.find((k) => k.fach === f.id && !wahl.includes(k)));
  }
  for (const k of vorrat) nimm(k);
  const karten = mischen(wahl, next);
  return {
    runde: runde.id,
    karten: karten.map((k) => k.id),
    richtig: Object.fromEntries(karten.map((k) => [k.id, k.fach])),
  };
}

export function check(task: Task, answer: Answer | undefined): boolean {
  if (answer === undefined || answer === null) return false;
  return task.karten.every((id) => answer[id] === task.richtig[id]);
}

export function solution(task: Task): Answer {
  return { ...task.richtig };
}

export function wrong(task: Task): Answer {
  const antwort = solution(task);
  const erste = task.karten[0] as string;
  antwort[erste] = Object.values(task.richtig).find((f) => f !== task.richtig[erste]) ?? "";
  return antwort;
}

export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  if (answer === undefined || answer === null) return undefined;
  const falsche = task.karten.filter((k) => answer[k] !== task.richtig[k]);
  const id = falsche[0];
  if (id === undefined) return undefined;
  const runde = rundeVon(props, task.runde);
  const karte = runde?.karten.find((k) => k.id === id);
  return fuellen(props.texte.falsch, {
    karte: zitat(karte?.text ?? id),
    gewaehlt: runde?.faecher.find((f) => f.id === answer[id])?.name ?? "",
    hinweis: karte?.hinweis ?? "",
    n: falsche.length,
  });
}

export function unanswered(props: Props, _lang?: string): string {
  return props.texte.unbeantwortet;
}

export function describe(task: Task, props: Props, _lang?: string): { task: string; solution: string } {
  const runde = rundeVon(props, task.runde);
  const karte = (id: string) => runde?.karten.find((k) => k.id === id)?.text ?? id;
  const fach = (id: string | undefined) => runde?.faecher.find((f) => f.id === id)?.name ?? "";
  return {
    task: [
      runde?.auftrag ?? "",
      "",
      `${runde?.faecher.map((f) => f.name).join(" · ") ?? ""}`,
      "",
      ...task.karten.map((id) => `- ${karte(id)}`),
    ].join("\n"),
    solution: task.karten.map((id) => `- ${karte(id)} → ${fach(task.richtig[id])}`).join("\n"),
  };
}

export const about = {
  task: "Unter einem Auftrag stehen Karten. Zu jeder Karte wählt das Kind ein Fach (zum Beispiel das Ziel eines Satzes). Dann drückt es „Prüfen“.",
  answer: "Je Karte ein Fach.",
  correct: "Richtig, wenn jede Karte in ihrem Fach liegt.",
  mistakes: ["Eine Karte in das Fach gelegt, das nur äußerlich passt (Grenzfall)."],
};
