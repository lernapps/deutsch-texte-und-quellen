// K-11 Quellen-Check: die Logik. Zuerst gebaut in lernapps/deutsch-medien-entdecken (E13, lernapps/apps#1488) nach
// docs/konzepte/K-11-quellencheck.md. Modi `pruefen` und `vergleichen`. Kopien nennen diese Herkunft.
// Kopie aus main (0c8b3b9), für E24 erweitert: Stellen mit Unterseite, eigene Belege-Werte je Quellentyp.
// Kopie aus lernapps/deutsch-recherche-referat-lesen (work, 1f14d04). Erweitert für lernapps/deutsch-texte-und-quellen
// (lernapps/apps#1503): Modus `quellenangabe` (Logik in Angabenbau.ts).
import {
  FRAGEN,
  WERTE,
  baue,
  kern,
  text,
  urteilAus,
  werteVon,
  type Bauplan,
  type Belege,
  type Datum,
  type FrageId,
  type Quelle,
  type Quellentyp,
  type Rolle,
  type Text,
  type Thema,
  type Urteil,
  type Wer,
  type Wozu,
} from "./Quellenbaukasten.ts";
import {
  angabeText,
  baueAufgabe,
  grund,
  stellenVon,
  stimmt,
  type Angabe,
  type AngabeAufgabe,
  type AngabeTexte,
} from "./Angabenbau.ts";
import { fuellen, zufall } from "./Zufall.ts";

export interface Props {
  themen?: Thema[] | undefined;
  quellentypen?: Quellentyp[] | undefined;
  meldungen?: Text[] | undefined;
  /** Aktive Fragen, durch Komma getrennt (wer, wann, wozu, belege). @verbatim */
  aktiv?: string | undefined;
  /** Quellentypen dieser Übung, durch Komma getrennt; leer: alle. @verbatim */
  typen?: string | undefined;
  /** Themen dieser Übung, durch Komma getrennt; leer: alle. @verbatim */
  auswahl?: string | undefined;
  /** Das Urteil ist verlangt. */
  urteil?: boolean | undefined;
  /** An einem Merkmal hängt das Urteil: Ändert man es, ändert sich das Urteil. */
  knapp?: boolean | undefined;
  /** @verbatim */
  modus?: "pruefen" | "vergleichen" | "quellenangabe" | undefined;
  /** Modus quellenangabe: die Quellen und die Texte. */
  angaben?: Angabe[] | undefined;
  angabetexte?: AngabeTexte | undefined;
  /** Bei `vergleichen`: unterscheiden sich die Quellen in einer oder in mehreren Antworten? @verbatim */
  stufe?: "eine" | "mehrere" | undefined;
}

export interface Task {
  modus: "pruefen" | "vergleichen" | "quellenangabe";
  angabe?: AngabeAufgabe | undefined;
  aktiv: FrageId[];
  urteilVerlangt: boolean;
  quellen: Quelle[];
}

export interface Antwort1 {
  wert: string;
  stelle: Rolle;
}
export type Answer = {
  wer?: Antwort1;
  wann?: Antwort1;
  wozu?: Antwort1;
  belege?: Antwort1;
  urteil?: Urteil;
  wahl?: "A" | "B";
  teile?: string[];
};

const liste = (s: string | undefined) =>
  (s ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

const URTEILE: Urteil[] = ["verlaesslich", "vorsicht", "nicht"];
const RANG: Record<Urteil, number> = { verlaesslich: 2, vorsicht: 1, nicht: 0 };
const WER = WERTE.wer as readonly Wer[];
const DATEN: Datum[] = ["neu", "alt", "kein"];
const WOZU = WERTE.wozu as readonly Wozu[];
const BELEGE = WERTE.belege as readonly Belege[];

type Kombi = Pick<Bauplan, "wer" | "datum" | "wozu" | "belege">;
const KOMBIS: Kombi[] = WER.flatMap((wer) =>
  DATEN.flatMap((datum) => WOZU.flatMap((wozu) => BELEGE.map((belege) => ({ wer, datum, wozu, belege })))),
);

const einer = <T>(xs: readonly T[], next: () => number): T => xs[Math.floor(next() * xs.length)] as T;
const urteilKombi = (k: Kombi, zeit: boolean): Urteil => urteilAus(werteVon({ ...k, typ: "", thema: "" }, zeit));

function themenUndTypen(props: Props): { themen: Thema[]; typen: Quellentyp[] } {
  const nur = liste(props.auswahl);
  const nurTypen = liste(props.typen);
  return {
    themen: (props.themen ?? []).filter((t) => nur.length === 0 || nur.includes(t.id)),
    typen: (props.quellentypen ?? []).filter((t) => nurTypen.length === 0 || nurTypen.includes(t.id)),
  };
}

const aktiveFragen = (props: Props) => FRAGEN.filter((f) => liste(props.aktiv).includes(f));

const maengelZahl = (w: Record<FrageId, string>): number =>
  [w.wer !== "fach", w.wann !== "passt", w.wozu !== "informieren", kern(w.belege) !== "genannt"].filter(Boolean).length;

/** Kombinationen, die sich von `k` in genau einer Frage unterscheiden und ein anderes Urteil ergeben. */
function nachbarn(k: Kombi, zeit: boolean): Kombi[] {
  return KOMBIS.filter((n) => {
    const a = werteVon({ ...k, typ: "", thema: "" }, zeit);
    const b = werteVon({ ...n, typ: "", thema: "" }, zeit);
    return FRAGEN.filter((f) => a[f] !== b[f]).length === 1 && urteilKombi(n, zeit) !== urteilKombi(k, zeit);
  });
}

export function generate(seed: number, props: Props): Task {
  if (props.modus === "quellenangabe") {
    const angabe = baueAufgabe(seed, props.angaben ?? []);
    return { modus: "quellenangabe", angabe, aktiv: [], urteilVerlangt: false, quellen: [] };
  }
  const next = zufall(seed);
  next();
  const { themen, typen } = themenUndTypen(props);
  const thema = einer(themen, next);
  const aktiv = aktiveFragen(props);
  const modus = props.modus ?? "pruefen";
  const variante = Math.floor(next() * 6);
  const bau = (k: Kombi & { variante?: number }, typ: string) =>
    baue({ variante, ...k, typ, thema: thema.id }, props.themen ?? [], props.quellentypen ?? [], props.meldungen ?? []);

  if (modus === "vergleichen") {
    const stufe = props.stufe ?? "mehrere";
    const typ = einer(typen, next).id;
    // Die bessere Quelle steht in der Hälfte der Aufgaben oben.
    const gut = einer(
      KOMBIS.filter(
        (k) =>
          urteilKombi(k, thema.zeitkritisch) ===
          (stufe === "eine" ? "verlaesslich" : einer(["verlaesslich", "vorsicht"] as Urteil[], next)),
      ),
      next,
    );
    const kandidaten =
      stufe === "eine"
        ? nachbarn(gut, thema.zeitkritisch)
        : KOMBIS.filter((n) => {
            const a = werteVon({ ...gut, typ: "", thema: "" }, thema.zeitkritisch);
            const b = werteVon({ ...n, typ: "", thema: "" }, thema.zeitkritisch);
            return (
              FRAGEN.filter((f) => a[f] !== b[f]).length >= 2 &&
              // Die schlechtere Quelle hat auch mehr Mängel: kein Gleichstand, den nur die Sonderregel auflöst.
              maengelZahl(b) > maengelZahl(a) &&
              RANG[urteilKombi(n, thema.zeitkritisch)] < RANG[urteilKombi(gut, thema.zeitkritisch)]
            );
          });
    const schlecht = einer(kandidaten, next);
    const paar = [bau(gut, typ), bau({ ...schlecht, variante: variante + 1 }, typ)];
    const [a, b] = next() < 0.5 ? paar : [paar[1] as Quelle, paar[0] as Quelle];
    // Zwei Seiten haben zwei Adressen. Die zweite Stelle bekommt sie, damit die Adresse nichts verrät.
    const zweite = b!.adresse ? { ...b!, adresse: b!.adresse.replace(".example", "-portal.example") } : b!;
    return { modus, aktiv, urteilVerlangt: false, quellen: [a as Quelle, zweite] };
  }

  const typ = einer(typen, next).id;
  let kombi: Kombi;
  if (props.urteil && props.knapp) {
    const gute = { wer: "fach", wann: "passt", wozu: "informieren", belege: "genannt" };
    const maengel = (k: Kombi) => {
      const w = werteVon({ ...k, typ: "", thema: "" }, thema.zeitkritisch);
      return FRAGEN.filter((f) => w[f] !== gute[f]);
    };
    const ziel = einer(URTEILE, next);
    const passend = KOMBIS.filter((k) => urteilKombi(k, thema.zeitkritisch) === ziel);
    // „nicht verlässlich“ knapp: zwei Mängel, und wird einer behoben, heißt es „mit Vorsicht“.
    const moeglich = passend.filter((k) => maengel(k).length === { verlaesslich: 0, vorsicht: 1, nicht: 2 }[ziel]);
    // Erst die Frage ziehen, damit jede gleich oft entscheidet („Datum alt“ zählt nur bei zeitkritischen Themen).
    const frage = einer([...new Set(moeglich.map((k) => maengel(k)[0]))], next);
    kombi = einer(
      moeglich.filter((k) => maengel(k)[0] === frage),
      next,
    );
  } else if (props.urteil) {
    // Erst das Urteil ziehen, damit „verlässlich“ nicht selten ist.
    const ziel = einer(URTEILE, next);
    kombi = einer(
      KOMBIS.filter((k) => urteilKombi(k, thema.zeitkritisch) === ziel),
      next,
    );
  } else {
    // Je Frage ein Wert gleich verteilt; „alt“ und „passt“ bei festen Themen über das Datum.
    const wann = einer(WERTE.wann, next);
    const datum: Datum =
      wann === "kein"
        ? "kein"
        : wann === "alt" && thema.zeitkritisch
          ? "alt"
          : thema.zeitkritisch
            ? "neu"
            : einer(["neu", "alt"] as Datum[], next);
    // Solange „Wozu“ nicht gefragt ist, gibt es keine Anzeigen, Witze oder Meinungssätze: Sie lenken nur ab.
    const wozu = aktiv.includes("wozu") ? einer(WOZU, next) : "informieren";
    kombi = { wer: einer(WER, next), datum, wozu, belege: einer(BELEGE, next) };
  }
  return { modus, aktiv, urteilVerlangt: props.urteil === true, quellen: [bau(kombi, typ)] };
}

const besser = (task: Task): "A" | "B" =>
  RANG[(task.quellen[0] as Quelle).urteil] > RANG[(task.quellen[1] as Quelle).urteil] ? "A" : "B";

export function check(task: Task, answer: Answer | undefined): boolean {
  if (answer === undefined || answer === null) return false;
  if (task.angabe) return stimmt(task.angabe, answer.teile);
  if (task.modus === "vergleichen") return answer.wahl === besser(task);
  const q = task.quellen[0] as Quelle;
  const passt = task.aktiv.every((f) => {
    const a = answer[f];
    return a !== undefined && a.wert === q.werte[f] && q.orte[f].includes(a.stelle);
  });
  return passt && (!task.urteilVerlangt || answer.urteil === q.urteil);
}

export function solution(task: Task): Answer {
  if (task.angabe) return { teile: [...task.angabe.folge] };
  if (task.modus === "vergleichen") return { wahl: besser(task) };
  const q = task.quellen[0] as Quelle;
  const a: Answer = {};
  for (const f of task.aktiv) a[f] = { wert: q.werte[f], stelle: q.orte[f][0] as Rolle };
  if (task.urteilVerlangt) a.urteil = q.urteil;
  return a;
}

/** Die typische falsche Antwort: ein falscher Wert bei „Wozu“ (sonst bei der ersten Frage). */
export function wrong(task: Task): Answer {
  if (task.angabe) return { teile: [...task.angabe.folge].reverse() };
  const a = solution(task);
  if (task.modus === "vergleichen") return { wahl: a.wahl === "A" ? "B" : "A" };
  const f: FrageId = task.aktiv.includes("wozu") ? "wozu" : (task.aktiv[0] as FrageId);
  const alt = a[f] as Antwort1;
  const werte = f === "belege" ? (task.quellen[0] as Quelle).belegeWerte : (WERTE[f] as readonly string[]);
  const falsch = werte.find((w) => w !== alt.wert) as string;
  a[f] = { wert: falsch, stelle: alt.stelle };
  return a;
}

const stellenName = (q: Quelle, r: Rolle) => q.stellen.find((s) => s.rolle === r)?.name ?? r;

export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  if (answer === undefined || answer === null) return undefined;
  if (task.angabe) return grund(task.angabe, answer.teile ?? [], props.angabetexte as AngabeTexte);
  const m = (id: string, werte: Record<string, string> = {}) => fuellen(text(props.meldungen ?? [], id), werte);
  if (task.modus === "vergleichen") {
    if (answer.wahl === besser(task)) return undefined;
    return m(`r.vergleich.${(props.stufe ?? "mehrere") === "eine" ? "eine" : "mehr"}`);
  }
  const q = task.quellen[0] as Quelle;
  const stellen = {
    sAutor: stellenName(q, "autor"),
    sFuss: stellenName(q, "fuss"),
    sDatum: stellenName(q, "datum"),
    sText: stellenName(q, "text"),
    sRand: stellenName(q, "rand"),
    sBeleg: stellenName(q, "beleg"),
  };
  for (const f of task.aktiv) {
    const a = answer[f];
    if (a === undefined) return undefined;
    if (a.wert !== q.werte[f]) return m(`r.${f}.${a.wert}`, stellen);
    if (!q.orte[f].includes(a.stelle)) return m("r.stelle", { frage: m(`frage.${f}`) });
  }
  if (!task.urteilVerlangt || answer.urteil === undefined || answer.urteil === q.urteil) return undefined;
  if (RANG[answer.urteil] > RANG[q.urteil]) {
    const ausschlag = task.aktiv.filter(
      (f) =>
        (f === "belege" ? kern(q.werte[f]) : q.werte[f]) !==
        { wer: "fach", wann: "passt", wozu: "informieren", belege: "genannt" }[f],
    );
    // „mit Vorsicht“ statt „nicht verlässlich“ braucht die Regel für „nicht verlässlich“, nicht die für „verlässlich“.
    if (answer.urteil === "vorsicht") return m("r.urteil.nochSchlechter");
    return m(ausschlag.length > 0 ? "r.urteil.zuGut" : "r.urteil.mitte", {
      fragen: ausschlag.map((f) => `„${m(`frage.${f}`)}“`).join(" und "),
    });
  }
  return m(q.urteil === "vorsicht" && answer.urteil === "nicht" ? "r.urteil.zuStreng" : "r.urteil.mitte");
}

export function unanswered(props: Props, _lang?: string): string {
  if (props.modus === "quellenangabe") return props.angabetexte?.unbeantwortet ?? "";
  if (props.modus === "vergleichen") return text(props.meldungen ?? [], "r.unbeantwortetVergleich");
  return text(props.meldungen ?? [], props.urteil ? "r.unbeantwortet" : "r.unbeantwortetOhne");
}

function alsText(q: Quelle, props: Props): string {
  const kopf = [`${q.typName}${q.adresse ? ` (${q.adresse})` : ""}`];
  return [
    ...kopf,
    "",
    ...q.stellen.map(
      (s) => `- ${s.name}: ${s.werbung ? `${text(props.meldungen ?? [], "q.werbung")}: ` : ""}${s.text}`,
    ),
  ].join("\n");
}

export function describe(task: Task, props: Props, _lang?: string): { task: string; solution: string } {
  if (task.angabe) {
    const t = props.angabetexte as AngabeTexte;
    const q = task.angabe.quelle;
    return {
      task: [
        q.art === "buch" ? t.aufgabeBuch : t.aufgabeInternet,
        "",
        ...stellenVon(q, t).map((s) => `- ${s.name}: ${s.text}`),
        "",
        ...task.angabe.bausteine.map((b) => `- ${b.text}`),
      ].join("\n"),
      solution: angabeText(q),
    };
  }
  const m = (id: string) => text(props.meldungen ?? [], id);
  const frage = `${m("q.suchfrage")} ${(task.quellen[0] as Quelle).frage}`;
  if (task.modus === "vergleichen") {
    return {
      task: [
        m("q.vergleich"),
        frage,
        "",
        `**${m("q.quelleA")}**`,
        alsText(task.quellen[0] as Quelle, props),
        "",
        `**${m("q.quelleB")}**`,
        alsText(task.quellen[1] as Quelle, props),
      ].join("\n"),
      solution: `${m("q.vergleichFrage")} ${m(besser(task) === "A" ? "q.quelleA" : "q.quelleB")}`,
    };
  }
  const q = task.quellen[0] as Quelle;
  const zeilen = task.aktiv.map(
    (f) =>
      `- ${m(`frage.${f}`)} ${m(`wert.${f}.${q.werte[f]}`)} (${m("l.stelle")}: ${stellenName(q, q.orte[f][0] as Rolle)})${f === "wer" ? ` – ${q.grund}` : ""}`,
  );
  if (task.urteilVerlangt) zeilen.push(`- ${m("l.urteil")}: ${m(`urteil.${q.urteil}`)}`);
  return {
    task: [m("q.aufgabe"), frage, "", alsText(q, props)].join("\n"),
    solution: zeilen.join("\n"),
  };
}

export const about = {
  task: "Eine erfundene Quelle zu einer Suchfrage. Das Kind wählt je Frage, die auf der Seite dran ist (Wer, später auch Wann, Wozu, Belege), eine Antwort und zeigt die Stelle in der Quelle; später urteilt es auch oder vergleicht zwei Quellen.",
  answer: "Je Frage ein Wert und eine Stelle, dazu ein Urteil; beim Vergleich Quelle A oder B. Dann „Prüfen“.",
  correct: "Jeder Wert stimmt, die Stelle zeigt ihn, und das Urteil folgt aus den vier Antworten.",
  mistakes: ["Datum ohne Blick auf das Thema bewertet.", "„Fachleute sagen“ als Beleg gezählt.", "Werbung übersehen."],
};
