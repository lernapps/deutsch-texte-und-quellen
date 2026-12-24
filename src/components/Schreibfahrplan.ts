// Kopie in lernapps/deutsch-schule-und-beruf (E27) aus lernapps/deutsch-sachlich-schreiben (E20, work, Commit b65d70c): src/components/Schreibfahrplan.ts.
// Erweitert für E27 (lernapps/apps#1502): `zusatz` je Station auch im Übungsmodus.
// Kopie in lernapps/deutsch-sachlich-schreiben (E20) aus deutsch-vortragen-und-szenen-spielen (work, Commit 177e8c9), Code unverändert: src/components/Schreibfahrplan.ts.
// Herkunft: lernapps/deutsch-maerchen-fabeln-sagen (Commit 5ca4f5c), src/components/Schreibfahrplan.ts. Zuerst gebaut nach K-01
// Schreibfahrplan (lernapps/app-templates, Branch konzepte/deutsch, docs/konzepte/K-01-schreibfahrplan.md).
// Wer kopiert, nennt diese Herkunft, darf Schreibformen, Aufträge, Karten und Checklisten (Daten) ergänzen; die vier
// Stationen, ihre Namen, ihre Reihenfolge und die Form von Aufgabe und Antwort bleiben.
//
// Die Logik von Schreibfahrplan.vue (Modus zuordnen): ein Schreibauftrag und drei bis sechs Karten aus dem Vorrat
// seiner Schreibform. Antwort: je Karte die Station 1 bis 4. Richtig, wenn jede Karte an einer ihrer Stationen liegt.
// Die Anzeige ohne Übung (Modus anzeigen der Beschreibung) ist SchreibfahrplanAnzeige.vue.

import { fuellen, mischen, zufall } from "./Zufall.ts";

export interface Karte {
  /** @verbatim */
  id: string;
  /** Ein Schritt in der Ich-Form, im Präsens, eine Tätigkeit. */
  text: string;
  /** Die Stationen, an die die Karte gehört (meist eine). */
  stationen: number[];
}

export interface Auftrag {
  /** @verbatim */
  id: string;
  anlass: string;
  adressat: string;
  schreibform: string;
  /** Je Station (1 bis 4, in dieser Reihenfolge) eine Zeile zum Auftrag, unter dem festen Namen (E27). */
  zusatz?: string[] | undefined;
}

export interface Schreibform {
  /** @verbatim */
  id: string;
  name: string;
  checkliste: string[];
  auftraege: Auftrag[];
  karten: Karte[];
}

export interface Station {
  nr: number;
  name: string;
  frage: string;
}

export interface Texte {
  aufgabe: string;
  anlass: string;
  adressat: string;
  schreibform: string;
  stationen: Station[];
  vorrat: string;
  /** Name einer Station für Screenreader, mit {nr}, {name} und {n}. */
  station: string;
  leer: string;
  gelegt: string;
  zurueck: string;
  /** Rückmeldung, mit {karte}, {nr}, {name}, {frage}. */
  falsch: string;
  unbeantwortet: string;
}

export interface Props {
  schreibformen: Schreibform[];
  /** Die Schreibformen dieser Übung, durch Komma getrennt; leer: alle. @verbatim */
  auswahl?: string | undefined;
  /** Wie viele Karten eine Aufgabe hat, 3 bis 6. */
  anzahl?: number | undefined;
  texte: Texte;
}

export interface Task {
  form: string;
  auftrag: string;
  karten: string[];
  /** Je Karte die richtigen Stationen. */
  richtig: Record<string, number[]>;
}

export type Answer = Record<string, number>;

const liste = (text: string | undefined) =>
  (text ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

export function formVon(props: Props, id: string): Schreibform | undefined {
  return props.schreibformen.find((f) => f.id === id);
}

export function generate(seed: number, props: Props): Task {
  const next = zufall(seed);
  const nur = liste(props.auswahl);
  const formen = nur.length === 0 ? props.schreibformen : props.schreibformen.filter((f) => nur.includes(f.id));
  const form = formen[Math.floor(next() * formen.length)] ?? formen[0];
  const auftrag = form?.auftraege[Math.floor(next() * (form?.auftraege.length ?? 1))] ?? form?.auftraege[0];
  const n = Math.min(6, Math.max(3, Math.round(props.anzahl ?? 4)));
  const vorrat = mischen(form?.karten ?? [], next);
  // je Station eine Karte zuerst (eindeutige zuerst), dann der Rest; so liegen immer mehrere Stationen vor
  const gewaehlt: Karte[] = [];
  for (const nr of mischen([1, 2, 3, 4], next)) {
    const k =
      vorrat.find((x) => x.stationen.length === 1 && x.stationen[0] === nr && !gewaehlt.includes(x)) ??
      vorrat.find((x) => x.stationen.includes(nr) && !gewaehlt.includes(x));
    if (k !== undefined && gewaehlt.length < n) gewaehlt.push(k);
  }
  for (const k of vorrat) if (gewaehlt.length < n && !gewaehlt.includes(k)) gewaehlt.push(k);
  const karten = mischen(gewaehlt, next);
  return {
    form: form?.id ?? "",
    auftrag: auftrag?.id ?? "",
    karten: karten.map((k) => k.id),
    richtig: Object.fromEntries(karten.map((k) => [k.id, [...k.stationen]])),
  };
}

export function check(task: Task, answer: Answer | undefined): boolean {
  if (answer === undefined || answer === null) return false;
  return task.karten.every((id) => (task.richtig[id] ?? []).includes(answer[id] ?? 0));
}

export function solution(task: Task): Answer {
  return Object.fromEntries(task.karten.map((id) => [id, task.richtig[id]?.[0] ?? 1]));
}

export function wrong(task: Task): Answer {
  const antwort = solution(task);
  const erste = task.karten[0];
  if (erste !== undefined) antwort[erste] = [1, 2, 3, 4].find((nr) => !(task.richtig[erste] ?? []).includes(nr)) ?? 1;
  return antwort;
}

export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  if (answer === undefined || answer === null) return undefined;
  const id = task.karten.find((k) => !(task.richtig[k] ?? []).includes(answer[k] ?? 0));
  if (id === undefined) return undefined;
  const karte = formVon(props, task.form)?.karten.find((k) => k.id === id);
  const nr = task.richtig[id]?.[0] ?? 1;
  const station = props.texte.stationen.find((s) => s.nr === nr);
  return fuellen(props.texte.falsch, {
    karte: karte?.text ?? id,
    nr,
    name: station?.name ?? "",
    frage: station?.frage ?? "",
    gewaehltNr: answer[id] ?? 0,
    gewaehltName: props.texte.stationen.find((s) => s.nr === answer[id])?.name ?? "",
    gewaehltFrage: props.texte.stationen.find((s) => s.nr === answer[id])?.frage ?? "",
  });
}

export function unanswered(props: Props, _lang?: string): string {
  return props.texte.unbeantwortet;
}

export function describe(task: Task, props: Props, _lang?: string): { task: string; solution: string } {
  const form = formVon(props, task.form);
  const auftrag = form?.auftraege.find((a) => a.id === task.auftrag);
  const text = (id: string) => form?.karten.find((k) => k.id === id)?.text ?? id;
  const name = (nr: number) => props.texte.stationen.find((s) => s.nr === nr)?.name ?? String(nr);
  return {
    task: [
      props.texte.aufgabe,
      "",
      `${props.texte.anlass}: ${auftrag?.anlass ?? ""}`,
      "",
      `${props.texte.adressat}: ${auftrag?.adressat ?? ""}`,
      "",
      `${props.texte.schreibform}: ${auftrag?.schreibform ?? ""}`,
      "",
      ...(auftrag?.zusatz ?? []).map((z, i) => `${i + 1}. ${name(i + 1)}: ${z}`),
      ...(auftrag?.zusatz ? [""] : []),
      ...task.karten.map((id) => `- „${text(id)}“`),
    ].join("\n"),
    solution: task.karten
      .map((id) => `- „${text(id)}“ → ${(task.richtig[id] ?? []).map((nr) => `${nr} ${name(nr)}`).join(" oder ")}`)
      .join("\n"),
  };
}

export const about = {
  task: "Schreibfahrplan: Ein Schreibauftrag steht oben, darunter die vier Stationen Ziel und Adressat, Plan, Schreiben, Überarbeiten. Das Kind legt Karten mit Schreibschritten („Ich wähle zwei Tiere …“) an die Station, an die sie gehören (antippen, dann Station oder Ziffer 1 bis 4). Dann drückt es „Prüfen“.",
  answer: "Je Karte die Nummer der Station.",
  correct: "Richtig, wenn jede Karte an einer ihrer Stationen liegt; manche Karten passen zu zwei Stationen.",
  mistakes: [
    "Eine Überarbeitung schon an Station 3 (Schreiben) gelegt.",
    "Plan und Schreiben verwechselt: Ideen sammeln an Station 3 gelegt.",
  ],
};
