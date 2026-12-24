// Die Logik von Basissatz.vue: den ersten Satz einer Inhaltsangabe zusammensetzen oder prüfen. Zuerst gebaut in
// lernapps/deutsch-sachlich-schreiben (E20, lernapps/apps#1495). Wer kopiert, nennt diese Herkunft; Werke und Texte sind
// Daten (erfundene Werke, damit keine Angabe falsch sein kann).
//
// Modus „bauen“: Zu einer Werkkarte hat der Satz Lücken für Textsorte, Titel, Verfasser, Jahr und Thema; beim Thema
// stehen Einzelheiten der Handlung als Ablenker. Modus „pruefen“: Ein fertiger Satz hat höchstens einen Mangel.

import { fuellen, mischen, zufall } from "./Zufall.ts";

export const luecken = ["textsorte", "titel", "autor", "jahr", "thema"] as const;
export type Luecke = (typeof luecken)[number];
export const befunde = ["textsorte", "titel", "autor", "jahr", "handlung", "nichts"] as const;
export type Befund = (typeof befunde)[number];

export interface Werk {
  /** @verbatim */
  id: string;
  /** Die Textsorte im Nominativ, z. B. „Erzählung“. */
  textsorte: string;
  /** Die Textsorte nach „In“, mit Artikel, z. B. „der Erzählung“. */
  imSatz: string;
  titel: string;
  autor: string;
  jahr: string;
  kurz: string;
  /** Das Thema, beginnt mit „um“. */
  thema: string;
  /** Zwei Einzelheiten der Handlung, beginnen mit „um“. */
  details: string[];
  /** Ein Thema, das nicht passt, beginnt mit „um“. */
  falsch: string;
}

export interface Texte {
  auftragBauen: string;
  auftragPruefen: string;
  werkkarte: string;
  textsorte: string;
  titel: string;
  autor: string;
  jahr: string;
  thema: string;
  kurz: string;
  satz: string;
  waehlen: string;
  satzIn: string;
  von: string;
  ausDemJahr: string;
  gehtEs: string;
  satzPruefen: string;
  befundTextsorte: string;
  befundTitel: string;
  befundAutor: string;
  befundJahr: string;
  befundHandlung: string;
  befundNichts: string;
  unbeantwortet: string;
  falschAngabe: string;
  falschDetail: string;
  falschThema: string;
  falschBefund: string;
  falschDa: string;
}

export interface Props {
  werke: Werk[];
  modus: "bauen" | "pruefen";
  texte: Texte;
}

export interface Task {
  modus: "bauen" | "pruefen";
  werk: string;
  /** Nur „bauen“: je Lücke die angebotenen Einträge. */
  optionen: Partial<Record<Luecke, string[]>>;
  /** Nur „pruefen“: der Mangel und der gezeigte Satz. */
  befund: Befund;
  satz: string;
  /** Nur „bauen“: je Lücke der richtige Eintrag. */
  richtig: Partial<Record<Luecke, string>>;
}

/** „bauen“: je Lücke der gewählte Eintrag. „pruefen“: ein Befund. */
export type Answer = Record<string, string> | string;

export const werkVon = (props: Props, id: string) => props.werke.find((w) => w.id === id) as Werk;

const richtig = (w: Werk): Record<Luecke, string> => ({
  textsorte: w.imSatz,
  titel: w.titel,
  autor: w.autor,
  jahr: w.jahr,
  thema: w.thema,
});

/** Der Basissatz; `ohne` lässt eine Angabe weg. */
export function satz(w: Werk, t: Texte, ohne?: Befund, thema: string = w.thema): string {
  const teile = [
    t.satzIn,
    ohne === "textsorte" ? "" : w.imSatz,
    ohne === "titel" ? "" : `„${w.titel}“`,
    ohne === "autor" ? "" : `${t.von} ${w.autor}`,
    ohne === "jahr" ? "" : `${t.ausDemJahr} ${w.jahr}`,
    `${t.gehtEs} ${thema}.`,
  ];
  return teile.filter(Boolean).join(" ");
}

export function generate(seed: number, props: Props): Task {
  const next = zufall(seed);
  const reihe = mischen(props.werke, next);
  const w = reihe[0] as Werk;
  if (props.modus === "pruefen") {
    // Die Handlung statt des Themas ist der häufigste Fehler, sie kommt doppelt vor.
    const ziehung: Befund[] = [...befunde, "handlung"];
    const befund = ziehung[Math.floor(next() * ziehung.length)] as Befund;
    const detail = w.details[Math.floor(next() * w.details.length)] as string;
    const text =
      befund === "handlung" ? satz(w, props.texte, undefined, detail) : satz(w, props.texte, befund as Befund);
    return { modus: "pruefen", werk: w.id, optionen: {}, befund, satz: text, richtig: {} };
  }
  // Ablenker bei Titel, Verfasser und Jahr stammen aus anderen Werkkarten.
  const andere = (f: (x: Werk) => string) => [...new Set(reihe.map(f))].slice(0, 4);
  const optionen: Record<Luecke, string[]> = {
    textsorte: mischen(
      andere((x) => x.imSatz),
      next,
    ),
    titel: mischen(
      andere((x) => x.titel),
      next,
    ),
    autor: mischen(
      andere((x) => x.autor),
      next,
    ),
    jahr: andere((x) => x.jahr).sort(),
    thema: mischen([w.thema, ...w.details, w.falsch], next),
  };
  return { modus: "bauen", werk: w.id, optionen, befund: "nichts", satz: "", richtig: richtig(w) };
}

export function check(task: Task, answer: Answer | undefined): boolean {
  if (answer === undefined || answer === null) return false;
  if (task.modus === "pruefen") return answer === task.befund;
  return typeof answer === "object" && luecken.every((l) => answer[l] === task.richtig[l]);
}

export function solution(task: Task): Answer {
  return task.modus === "pruefen" ? task.befund : { ...(task.richtig as Record<string, string>) };
}

/** Der typische Fehler: beim Bauen eine Einzelheit statt des Themas, beim Prüfen „Nichts fehlt“. */
export function wrong(task: Task): Answer {
  if (task.modus === "pruefen") return task.befund === "nichts" ? "handlung" : "nichts";
  const detail = (task.optionen["thema"] ?? []).find((o) => o !== task.richtig["thema"]) as string;
  return { ...(task.richtig as Record<string, string>), thema: detail };
}

const befundText = (t: Texte): Record<Befund, string> => ({
  textsorte: t.befundTextsorte,
  titel: t.befundTitel,
  autor: t.befundAutor,
  jahr: t.befundJahr,
  handlung: t.befundHandlung,
  nichts: t.befundNichts,
});

export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  if (answer === undefined || answer === null || check(task, answer)) return undefined;
  const t = props.texte;
  if (typeof answer === "string") {
    // Wer eine Angabe als fehlend meldet, die dasteht, soll sie im Satz suchen.
    const gemeldet = ["textsorte", "titel", "autor", "jahr"].includes(answer);
    return gemeldet ? fuellen(t.falschDa, { teil: t[answer as "titel"] }) : t.falschBefund;
  }
  const l = luecken.find((x) => answer[x] !== task.richtig[x]) as Luecke;
  if (l !== "thema") return fuellen(t.falschAngabe, { teil: t[l] });
  const detail = werkVon(props, task.werk).details.includes(answer["thema"] ?? "");
  return detail ? t.falschDetail : t.falschThema;
}

export function unanswered(props: Props, _lang?: string): string {
  return props.texte.unbeantwortet;
}

/** Die Werkkarte als Liste, für die Seite ohne JavaScript und den Tutor. */
const karte = (w: Werk, t: Texte) => [
  `**${t.werkkarte}**`,
  "",
  `- ${t.textsorte}: ${w.textsorte}`,
  `- ${t.titel}: ${w.titel}`,
  `- ${t.autor}: ${w.autor}`,
  `- ${t.jahr}: ${w.jahr}`,
  `- ${t.kurz}: ${w.kurz}`,
];

export function describe(task: Task, props: Props, _lang?: string): { task: string; solution: string } {
  const t = props.texte;
  const w = werkVon(props, task.werk);
  if (task.modus === "pruefen") {
    return {
      task: [t.auftragPruefen, "", ...karte(w, t), "", task.satz].join("\n"),
      solution: befundText(t)[task.befund],
    };
  }
  const wahl = luecken.map((l) => `- ${t[l]}: ${(task.optionen[l] ?? []).join(" · ")}`);
  return {
    task: [t.auftragBauen, "", ...karte(w, t), "", t.satz, "", ...wahl].join("\n"),
    solution: satz(w, t),
  };
}

export const about = {
  task: "Zu einer Werkkarte setzt das Kind den Basissatz aus fünf Angaben zusammen, oder es prüft einen fertigen Basissatz auf eine fehlende Angabe und darauf, ob statt des Themas eine Einzelheit der Handlung dasteht.",
  answer: "Je Lücke ein Eintrag, beim Prüfen ein Befund. Dann „Prüfen“.",
  correct: "Richtig, wenn alle fünf Lücken stimmen oder der Befund zutrifft.",
  mistakes: ["Eine Einzelheit der Handlung für das Thema gehalten.", "Eine fehlende Angabe übersehen."],
};
