// Die Logik von Zitierwerkstatt.vue, eigene Komponente dieser App (lernapps/apps#1503, Kapitel Zitieren).
//
// Ein fester Text (eine Zeile je Zeile der Ausgabe, Leerzeile zwischen Absätzen, Zählung wie in K-16) und Stellen, die
// wörtlich im Text stehen. Vier Modi:
// - waehlen: zu einer Aussage die Stelle wählen, die sie belegt (vier Stellen aus demselben Text).
// - einbauen: das Zitat mit Anführungszeichen und Zeilenangabe schreiben.
// - anpassen: ein Zitat mit […], einer Ergänzung in [ ] oder halben Anführungszeichen ‚…‘ anpassen.
// - pruefen: ein eingebautes Zitat beurteilen (richtig oder welcher Fehler).
// Die Zeilenangabe folgt der festen Form dieser App: (Z. 12), (Z. 12 f.), (Z. 12–15).

import { fuellen, mischen, zufall } from "./Zufall.ts";

export type Modus = "waehlen" | "einbauen" | "anpassen" | "pruefen";
export type Art = "auslassen" | "ergaenzen" | "innen";
export type Fehlerart = "richtig" | "wortlaut" | "zeile" | "zeichen" | "auslassung";
export const fehlerarten: Fehlerart[] = ["richtig", "wortlaut", "zeile", "zeichen", "auslassung"];

export interface Stelle {
  /** @verbatim */
  id: string;
  /** Die Stelle, wie sie im Text steht. */
  zitat: string;
  /** Die Aussage, die die Stelle belegt. */
  aussage: string;
  /** Die Wörter, die im Zitat mindestens stehen müssen, damit es die Aussage belegt. */
  kern: string;
  /** Stellen, die dieselbe Aussage stützen könnten und deshalb nicht als Ablenker erscheinen, durch Komma getrennt. @verbatim */
  aehnlich?: string | undefined;
  /** Modus anpassen: die Aufgabe dieser Stelle. @verbatim */
  art?: Art | undefined;
  /** art auslassen: die Wörter, die wegfallen. art ergaenzen: das Wort, nach dem die Ergänzung steht. */
  woran?: string | undefined;
  /** art ergaenzen: die Ergänzung. */
  einsatz?: string | undefined;
  /** Modus pruefen: ein Wort der Stelle und das Wort, das es fälschlich ersetzt. */
  alt?: string | undefined;
  neu?: string | undefined;
  /** Modus pruefen: ein Wort, das fälschlich ohne Kennzeichnung fehlt. */
  stumm?: string | undefined;
}

/** Die Texte der Komponente als Liste (src/data/zitat-texte.yaml). */
export interface Meldung {
  /** @verbatim */
  id: string;
  text: string;
}

export const meldung = (texte: readonly Meldung[], id: string): string => texte.find((m) => m.id === id)?.text ?? id;

export interface Props {
  text: string;
  aufgaben: Stelle[];
  /** @verbatim */
  modus: Modus;
  /** Nur diese Stellen, durch Komma getrennt; leer: alle passenden. @verbatim */
  auswahl?: string | undefined;
  texte: Meldung[];
}

export interface Task {
  modus: Modus;
  stelle: string;
  /** Die Stelle und der Text: check bekommt keine Props. */
  daten: Stelle;
  text: string;
  /** waehlen: die vier Stellen zur Wahl, gemischt. */
  angebote: string[];
  /** pruefen: die gezeigte Fassung und ihr Urteil. */
  fassung: string;
  urteil: Fehlerart;
}

export type Answer = string;

// ── Text und Wörter ──

export interface Zeile {
  nr: number;
  text: string;
  absatz: number;
}

export function zeilen(text: string): Zeile[] {
  const out: Zeile[] = [];
  let absatz = 0;
  let leer = false;
  for (const roh of text.split("\n")) {
    const t = roh.trim();
    if (t === "") {
      leer = out.length > 0;
      continue;
    }
    if (leer) absatz++;
    leer = false;
    out.push({ nr: out.length + 1, text: t, absatz });
  }
  return out;
}

export interface Wort {
  w: string;
  zeile: number;
}

const norm = (w: string) => w.replace(/[^\p{L}\p{N}-]/gu, "");
export const woerter = (s: string): string[] => s.split(/\s+/).map(norm).filter(Boolean);

export function textwoerter(text: string): Wort[] {
  return zeilen(text).flatMap((z) => woerter(z.text).map((w) => ({ w, zeile: z.nr })));
}

const gleich = (a: string, b: string, erstes: boolean) =>
  a === b || (erstes && a.toLocaleLowerCase("de") === b.toLocaleLowerCase("de"));

/** Die Wortnummer, ab der `teil` im Text steht, oder -1. */
export function finde(alle: readonly Wort[], teil: readonly string[], ab = 0): number {
  if (teil.length === 0) return -1;
  for (let i = ab; i + teil.length <= alle.length; i++)
    if (teil.every((w, j) => gleich((alle[i + j] as Wort).w, w, j === 0))) return i;
  return -1;
}

/** Die Zeilenangabe in der Form dieser App. */
export function angabe(von: number, bis: number): string {
  if (von === bis) return `(Z. ${von})`;
  if (bis === von + 1) return `(Z. ${von} f.)`;
  return `(Z. ${von}–${bis})`;
}

/** Die Wortnummern und die Zeilenangabe einer Stelle, die wörtlich im Text steht. */
export function ort(text: string, zitat: string): { von: number; bis: number; zeilen: [number, number] } {
  const alle = textwoerter(text);
  const teil = woerter(zitat);
  const von = finde(alle, teil);
  const bis = von + teil.length - 1;
  return { von, bis, zeilen: [(alle[von] as Wort)?.zeile ?? 0, (alle[bis] as Wort)?.zeile ?? 0] };
}

/** Inneres Anführungszeichen „…“ wird zu ‚…‘. */
export const halb = (s: string) => s.replaceAll("„", "‚").replaceAll("“", "‘");

/** Die Stelle ohne den Schlusspunkt: Nach der Zeilenangabe folgt der Punkt des eigenen Satzes. */
export const ohnePunkt = (s: string) => s.replace(/\.$/, "");

/** Das musterhafte Zitat einer Stelle. */
export function muster(props: { text: string }, s: Stelle, art?: Art): string {
  let inhalt = ohnePunkt(s.zitat);
  if (art === "auslassen") inhalt = ohnePunkt(s.zitat.replace(s.woran ?? "", "[…]"));
  else if (art === "ergaenzen") {
    const w = s.woran ?? "";
    const i = inhalt.indexOf(` ${w}`);
    const ende = i + w.length + 1;
    inhalt = i < 0 ? inhalt : `${inhalt.slice(0, ende)} [${s.einsatz}]${inhalt.slice(ende)}`;
  }
  const [von, bis] = ort(props.text, s.zitat).zeilen;
  return `„${halb(inhalt)}“ ${angabe(von, bis)}`;
}

// ── Lesen der Antwort ──

export interface Gelesen {
  inhalt: string;
  zeile: { von: number; bis: number } | undefined;
  /** Text außerhalb von Anführung und Zeilenangabe. */
  rest: string;
  zeichen: "voll" | "halb" | "keine";
}

export function lesen(a: string): Gelesen {
  let t = a.trim();
  let zeile: Gelesen["zeile"];
  const z = /\(\s*(?:Z\.|Zeilen?)\s*(\d+)\s*(?:(f\.)|[–-]\s*(\d+))?\s*\)/.exec(t);
  if (z) {
    const von = Number(z[1]);
    zeile = { von, bis: z[2] ? von + 1 : z[3] ? Number(z[3]) : von };
    t = (t.slice(0, z.index) + t.slice(z.index + z[0].length)).trim();
  }
  // Eine Zeilenangabe in anderer Form zählt als fehlend, nicht als eigene Wörter.
  else t = t.replace(/\(\s*Z[^)]*\)/, "").trim();
  const voll = /[„"“»]([\s\S]*)["“”«]/.exec(t);
  const halbe = /^[‚']([\s\S]*)[‘’']/.exec(t);
  const q = voll ?? halbe;
  if (!q) return { inhalt: t, zeile, rest: "", zeichen: "keine" };
  const rest = (t.slice(0, q.index) + t.slice(q.index + q[0].length)).replace(/[.,;:!?…\s]/g, "");
  return { inhalt: q[1] as string, zeile, rest, zeichen: voll ? "voll" : "halb" };
}

export type Teil = { art: "wort"; w: string } | { art: "weg" } | { art: "neu"; w: string };

/** [o]hne, [S]ie: ein angepasster Anfangsbuchstabe gehört zum Wort. */
const buchstabe = (s: string) => s.replace(/\[(\p{L})\](?=\p{L})/gu, "$1");

export function teile(inhalt: string): Teil[] {
  const out: Teil[] = [];
  for (const stueck of buchstabe(inhalt).split(/(\[[^\]]*\]|…|\.\.\.)/)) {
    const k = /^\[([^\]]*)\]$/.exec(stueck);
    if (/^(…|\.\.\.)$/.test(stueck)) out.push({ art: "weg" });
    else if (!k) out.push(...woerter(stueck).map((w) => ({ art: "wort" as const, w })));
    else if (/^(…|\.\.\.)$/.test((k[1] as string).trim())) out.push({ art: "weg" });
    else out.push({ art: "neu", w: (k[1] as string).trim() });
  }
  return out;
}

export interface Fund {
  von: number;
  bis: number;
  /** Die Wortnummern, die im Zitat stehen. */
  indizes: number[];
}

/** Legt die Wörter des Zitats in den Text: ohne Lücke, außer an […]. */
export function lege(alle: readonly Wort[], ts: readonly Teil[]): Fund | undefined {
  const segmente: string[][] = [[]];
  for (const t of ts) {
    if (t.art === "wort") (segmente.at(-1) as string[]).push(t.w);
    else if (t.art === "weg") segmente.push([]);
  }
  const echte = segmente.filter((s) => s.length > 0);
  const erste = echte[0];
  if (!erste) return undefined;
  for (let start = finde(alle, erste); start >= 0; start = finde(alle, erste, start + 1)) {
    const indizes = erste.map((_, j) => start + j);
    let pos = start + erste.length;
    let ok = true;
    for (const seg of echte.slice(1)) {
      // Nach […] fehlt mindestens ein Wort.
      const i = finde(alle, seg, pos + 1);
      if (i < 0 || i - pos > 15) {
        ok = false;
        break;
      }
      indizes.push(...seg.map((_, j) => i + j));
      pos = i + seg.length;
    }
    if (ok) return { von: start, bis: indizes.at(-1) as number, indizes };
  }
  return undefined;
}

export type Grund =
  | "keineZeichen"
  | "halbeAussen"
  | "aussenrum"
  | "keineZeile"
  | "falschZeile"
  | "auslassungFehlt"
  | "ergaenzungFehlt"
  | "wortGeaendert"
  | "nichtImText"
  | "nichtKuerzen"
  | "zuKurz"
  | "zuLang"
  | "auslassungFalsch"
  | "ergaenzungFalsch"
  | "innenFalsch"
  | "rundeKlammern"
  | "satzzeichen";

export interface Befund {
  grund: Grund;
  wort?: string | undefined;
}

/** Warum liegt das Zitat nicht im Text? */
function woranLiegts(alle: readonly Wort[], ws: string[]): Befund {
  // Ein fehlendes Wort: die Wörter stehen in dieser Folge mit kleinen Lücken im Text.
  for (let s = 0; s < alle.length; s++) {
    let i = s;
    let j = 0;
    let luecke = 0;
    while (i < alle.length && j < ws.length && luecke <= 6) {
      if (gleich((alle[i] as Wort).w, ws[j] as string, j === 0)) {
        j++;
        luecke = 0;
      } else luecke++;
      i++;
    }
    if (j === ws.length && ws.length > 2) return { grund: "auslassungFehlt" };
  }
  // Ein Wort zu viel: ohne dieses Wort passt es.
  for (let k = 0; k < ws.length && ws.length > 3; k++)
    if (
      finde(
        alle,
        ws.filter((_, j) => j !== k),
      ) >= 0
    )
      return { grund: "ergaenzungFehlt", wort: ws[k] };
  // Ein Wort geändert.
  for (let s = 0; s + ws.length <= alle.length && ws.length > 3; s++) {
    const anders = ws.filter((w, j) => !gleich((alle[s + j] as Wort).w, w, j === 0));
    if (anders.length === 1) return { grund: "wortGeaendert", wort: anders[0] };
  }
  return { grund: "nichtImText" };
}

const glatt = (s: string) =>
  s
    .replace(/[„“”"»«‚‘’']/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase("de");

/** Stehen die Stücke zwischen den gekennzeichneten Änderungen auch mit ihren Satzzeichen so im Text? */
function zeichenStimmen(text: string, inhalt: string): boolean {
  const original = glatt(
    zeilen(text)
      .map((z) => z.text)
      .join(" "),
  );
  return buchstabe(inhalt)
    .split(/\[[^\]]*\]|…|\.\.\./)
    .map((s, i, alle) => {
      const ohneAnfang = glatt(s).replace(/^[.,;:!?\s]+/, "");
      // Nur am Ende des Zitats darf ein Satzzeichen abweichen; vor […] oder [Ergänzung] zählt es.
      return i === alle.length - 1 ? ohneAnfang.replace(/[.,;:!?\s]+$/, "") : ohneAnfang;
    })
    .every((s) => original.includes(s));
}

/** Prüft ein geschriebenes Zitat: `undefined`, wenn es stimmt. */
export function befund(props: { text: string }, s: Stelle, art: Art | undefined, a: string): Befund | undefined {
  const g = lesen(a);
  if (g.zeichen === "keine") return { grund: "keineZeichen" };
  if (g.zeichen === "halb") return { grund: "halbeAussen" };
  if (g.rest !== "") return { grund: "aussenrum" };
  if (g.inhalt.includes("(") && !props.text.includes("(")) return { grund: "rundeKlammern" };
  const alle = textwoerter(props.text);
  const soll = ort(props.text, s.zitat);
  const ts = teile(g.inhalt);
  const fund = lege(alle, ts);
  if (!fund)
    return woranLiegts(
      alle,
      ts.flatMap((t) => (t.art === "wort" ? [t.w] : [])),
    );
  const neu = ts.filter((t) => t.art === "neu");
  const weg = ts.filter((t) => t.art === "weg").length;

  if (art === "auslassen") {
    const wegWoerter = woerter(s.woran ?? "");
    const ab = finde(alle, wegWoerter, soll.von);
    const erwartet = [];
    for (let i = soll.von; i <= soll.bis; i++) if (i < ab || i >= ab + wegWoerter.length) erwartet.push(i);
    if (weg === 0 || neu.length > 0) return { grund: "auslassungFalsch" };
    // Fällt das Ende weg, steht […] am Ende: die Wörter müssen genau stimmen.
    if (fund.indizes.join() !== erwartet.join()) return { grund: "auslassungFalsch" };
  } else {
    const kernVon = finde(alle, woerter(s.kern), soll.von);
    const kern = { von: kernVon, bis: kernVon + woerter(s.kern).length - 1 };
    if (fund.indizes[0]! > kern.von || fund.bis < kern.bis) return { grund: "zuKurz" };
    if (fund.indizes.length > 25) return { grund: "zuLang" };
    for (let i = kern.von; i <= kern.bis; i++) if (!fund.indizes.includes(i)) return { grund: "zuKurz" };
    if (art === "ergaenzen") {
      const wortNr = finde(alle, woerter(s.woran ?? ""), soll.von);
      let n = 0;
      let passt = false;
      for (const t of ts) {
        if (t.art === "wort") n++;
        else if (t.art === "neu")
          passt = fund.indizes[n - 1] === wortNr && t.w.toLocaleLowerCase("de") === s.einsatz?.toLocaleLowerCase("de");
      }
      if (neu.length !== 1 || !passt) return { grund: "ergaenzungFalsch" };
    } else if (neu.length > 0) return { grund: "nichtImText" };
    else if (weg > 0 && art === undefined) return { grund: "nichtKuerzen" };
  }
  if (s.zitat.includes("„") && /[„“"]/.test(g.inhalt)) return { grund: "innenFalsch" };
  if (art === "innen" && (/[„“"]/.test(g.inhalt) || !/[‚'][^‘’']+[‘’']/.test(g.inhalt)))
    return { grund: "innenFalsch" };
  if (!zeichenStimmen(props.text, g.inhalt)) return { grund: "satzzeichen" };
  if (!g.zeile) return { grund: "keineZeile" };
  const von = (alle[fund.von] as Wort).zeile;
  const bis = (alle[fund.bis] as Wort).zeile;
  if (g.zeile.von !== von || g.zeile.bis !== bis) return { grund: "falschZeile" };
  return undefined;
}

// ── Aufgaben ──

export const stelleVon = (props: Props, id: string) => props.aufgaben.find((s) => s.id === id) as Stelle;

function vorrat(props: Props): Stelle[] {
  const nur = (props.auswahl ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  return props.aufgaben.filter(
    (s) =>
      (nur.length === 0 || nur.includes(s.id)) &&
      (props.modus !== "anpassen" || s.art !== undefined) &&
      // Ein Zitat im Zitat wird erst beim Anpassen geübt.
      ((props.modus !== "waehlen" && props.modus !== "einbauen") || s.art !== "innen") &&
      (props.modus !== "pruefen" || (s.alt !== undefined && s.neu !== undefined && s.stumm !== undefined)),
  );
}

export function fassung(props: { text: string }, s: Stelle, urteil: Fehlerart): string {
  const richtig = muster(props, s);
  if (urteil === "richtig") return richtig;
  if (urteil === "zeichen") return richtig.replace("„", "").replace("“", "");
  if (urteil === "wortlaut") return richtig.replace(s.alt as string, s.neu as string);
  if (urteil === "auslassung") return richtig.replace(` ${s.stumm}`, "");
  const [von, bis] = ort(props.text, s.zitat).zeilen;
  const d = von > 6 ? -4 : 4;
  return richtig.replace(/\(Z\. .*\)$/, angabe(von + d, bis + d));
}

export function generate(seed: number, props: Props): Task {
  const next = zufall(seed);
  next();
  const stellen = vorrat(props);
  const s = stellen[Math.floor(next() * stellen.length)] as Stelle;
  const angebote =
    props.modus === "waehlen"
      ? mischen(
          [
            s,
            ...mischen(
              vorrat({ ...props, auswahl: "" }).filter(
                (o) => o.id !== s.id && !o.zitat.includes(s.kern) && !(s.aehnlich ?? "").split(",").includes(o.id),
              ),
              next,
            ).slice(0, 3),
          ].map((o) => o.id),
          next,
        )
      : [];
  const urteil = props.modus === "pruefen" ? (mischen(fehlerarten, next)[0] as Fehlerart) : "richtig";
  return {
    modus: props.modus,
    stelle: s.id,
    daten: s,
    text: props.text,
    angebote,
    fassung: props.modus === "pruefen" ? fassung(props, s, urteil) : "",
    urteil,
  };
}

export function auftrag(task: Task, props: Props): string {
  const s = stelleVon(props, task.stelle);
  const t = (id: string) => meldung(props.texte, id);
  if (task.modus === "waehlen") return fuellen(t("waehlen"), { aussage: s.aussage });
  if (task.modus === "pruefen") return t("pruefen");
  const art = task.modus === "anpassen" ? s.art : undefined;
  if (art === "auslassen") return fuellen(t("auslassen"), { zitat: s.zitat, weg: s.woran ?? "" });
  if (art === "ergaenzen")
    return fuellen(t("ergaenzen"), { zitat: s.zitat, wort: s.woran ?? "", einsatz: s.einsatz ?? "" });
  if (art === "innen") return fuellen(t("innen"), { zitat: s.zitat });
  return fuellen(t("einbauen"), { aussage: s.aussage });
}

const artVon = (task: Task) => (task.modus === "anpassen" ? task.daten.art : undefined);

function pruefe(task: Task, answer: Answer): Befund | { grund: "urteil" } | undefined {
  if (task.modus === "waehlen") return answer === task.stelle ? undefined : { grund: "urteil" };
  if (task.modus === "pruefen") return answer === task.urteil ? undefined : { grund: "urteil" };
  return befund(task, task.daten, artVon(task), answer);
}

export function check(task: Task, answer: Answer | undefined): boolean {
  return answer !== undefined && answer !== null && pruefe(task, answer) === undefined;
}

export function solution(task: Task): Answer {
  if (task.modus === "waehlen") return task.stelle;
  if (task.modus === "pruefen") return task.urteil;
  return muster(task, task.daten, artVon(task));
}

export function wrong(task: Task): Answer {
  if (task.modus === "waehlen") return task.angebote.find((a) => a !== task.stelle) ?? "";
  if (task.modus === "pruefen") return fehlerarten.find((f) => f !== task.urteil) as string;
  return "„Falsch“ (Z. 1)";
}

export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  if (answer === undefined || answer === null) return undefined;
  const b = pruefe(task, answer);
  if (!b) return undefined;
  if (b.grund === "urteil") return meldung(props.texte, task.modus === "waehlen" ? "falschWahl" : "falschUrteil");
  return fuellen(meldung(props.texte, b.grund), { wort: (b as Befund).wort ?? "" });
}

export function unanswered(props: Props, _lang?: string): string {
  return meldung(props.texte, "unbeantwortet");
}

export function describe(task: Task, props: Props, _lang?: string): { task: string; solution: string } {
  const liste = task.angebote.map((id) => `- „${halb(ohnePunkt(stelleVon(props, id).zitat))}“`);
  const urteile = fehlerarten.map((u) => `- ${meldung(props.texte, u)}`);
  const zeige = task.modus === "waehlen" ? liste : task.modus === "pruefen" ? [task.fassung, "", ...urteile] : [];
  const loesung =
    task.modus === "waehlen"
      ? `„${halb(ohnePunkt(stelleVon(props, task.stelle).zitat))}“`
      : task.modus === "pruefen"
        ? meldung(props.texte, task.urteil)
        : solution(task);
  return { task: [auftrag(task, props), "", ...zeige].join("\n"), solution: loesung };
}

export const about = {
  task: "Ein Text mit Zeilennummern. Das Kind wählt die belegende Stelle, schreibt ein Zitat mit Zeilenangabe, passt es an oder beurteilt ein Zitat.",
  answer: "Eine gewählte Stelle, ein geschriebenes Zitat oder ein Urteil.",
  correct:
    "Richtig, wenn die Stelle belegt, der Wortlaut unverändert oder die Änderung gekennzeichnet ist und die Zeilenangabe stimmt.",
  mistakes: [
    "Wörter ohne Kennzeichnung geändert oder weggelassen.",
    "Zeilenangabe falsch.",
    "Anführungszeichen fehlen.",
  ],
};
