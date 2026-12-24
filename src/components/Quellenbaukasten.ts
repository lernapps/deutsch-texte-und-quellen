// K-11 Quellen-Check: der Baukasten. Zuerst gebaut in lernapps/deutsch-medien-entdecken (E13, lernapps/apps#1488) nach
// docs/konzepte/K-11-quellencheck.md im Branch konzepte/deutsch von lernapps/app-templates. Kopien nennen diese Herkunft.
// Kopie aus main (0c8b3b9). Erweitert für E24 (lernapps/apps#1499): Stellen mit `seite` (Unterseiten einer Website),
// Quellentypen mit eigenen Belege-Werten (`belegeAls`): „Messung“ zählt wie „Quellen genannt“, „eigene Erfahrung“ wie
// „vage“; die Urteilsregel bleibt.
// Ein Bauplan legt Thema, Quellentyp und je Frage einen Wert fest; `baue` setzt daraus eine erfundene Quelle mit festen
// Stellen zusammen und weiß, an welchen Stellen jeder Wert zu sehen ist. Quellentypen und Themen sind Daten.

export type Rolle = "kopf" | "autor" | "datum" | "text" | "beleg" | "rand" | "fuss";
export type FrageId = "wer" | "wann" | "wozu" | "belege";
export type Wer = "fach" | "ohne" | "unbekannt";
export type Datum = "neu" | "alt" | "kein";
export type Wozu = "informieren" | "unterhalten" | "verkaufen" | "ueberzeugen";
export type Belege = "genannt" | "vage" | "keine";
export type BelegeWert = Belege | "messung" | "erfahrung";
/** Jeder neue Wert zählt wie ein Kernwert (K-11). */
export const kern = (b: string): string => (b === "messung" ? "genannt" : b === "erfahrung" ? "vage" : b);
export type Urteil = "verlaesslich" | "vorsicht" | "nicht";

export const FRAGEN: FrageId[] = ["wer", "wann", "wozu", "belege"];
export const WERTE = {
  wer: ["fach", "ohne", "unbekannt"],
  wann: ["passt", "alt", "kein"],
  wozu: ["informieren", "unterhalten", "verkaufen", "ueberzeugen"],
  belege: ["genannt", "vage", "keine"],
} as const;

export interface Quellentyp {
  /** @verbatim */
  id: string;
  name: string;
  adresse: boolean;
  datumWort: string;
  impressumWort: string;
  anschrift?: string;
  belegLeer?: string;
  /** Eigene Zeitangaben, vage Belege und Randtext dieses Typs (Infografik). */
  datumWerte?: { neu: string; alt: string; kein: string } | undefined;
  vageText?: string | undefined;
  randText?: string | undefined;
  autorLeer: string;
  fussLeer: string;
  /** Das Impressum gehört dem Betreiber, nie der Person, die schreibt (Netzwerk). */
  fussFest?: string;
  stellen: { rolle: string; name: string; seite?: string }[];
  /** Eigene Werte bei „Belege?“ statt „genannt“ und „vage“. */
  belegeAls?: { genannt: string; vage: string } | undefined;
}

export interface Thema {
  /** @verbatim */
  id: string;
  frage: string;
  zeitkritisch: boolean;
  /** @verbatim */
  adresse: string;
  titelInfo: string;
  titelSpass: string;
  titelVerkauf: string;
  titelMeinung: string;
  info: string;
  spass: string;
  meinung: string;
  werbung: string;
  beleg: string;
  vage: string;
  fachName: string;
  fachRolle: string;
  ohneName: string;
  ohneRolle: string;
  fachGrund: string;
  ohneGrund: string;
  /** Zweiter Name für dieselbe Rolle. */
  fachName2: string;
  ohneName2: string;
  /** Texte zu den eigenen Belege-Werten (Interview). */
  messung?: string | undefined;
  erfahrung?: string | undefined;
}

export interface Text {
  /** @verbatim */
  id: string;
  text: string;
}

export interface Bauplan {
  typ: string;
  thema: string;
  wer: Wer;
  datum: Datum;
  wozu: Wozu;
  belege: Belege;
  /** Wählt Name und Wortlaut, ändert nie einen Wert. */
  variante?: number;
}

export interface Stelle {
  rolle: Rolle;
  name: string;
  text: string;
  werbung?: boolean;
  /** Die Unterseite, auf der die Stelle steht. */
  seite?: string;
}

export interface Quelle {
  plan: Bauplan;
  frage: string;
  zeitkritisch: boolean;
  typName: string;
  adresse?: string;
  stellen: Stelle[];
  werte: Record<FrageId, string>;
  /** Die Werte zur Wahl bei „Belege?“. */
  belegeWerte: string[];
  /** Warum die Antwort auf „Wer?“ so lautet. */
  grund: string;
  /** Je Frage die Stellen, an denen der Wert zu sehen ist (die erste ist die Lösung). */
  orte: Record<FrageId, Rolle[]>;
  urteil: Urteil;
}

export const text = (texte: Text[], id: string): string => texte.find((t) => t.id === id)?.text ?? id;

/** Der Wert zu „Wann“: passt das Datum zum Thema? Ein altes Datum ist bei einem festen Thema kein Mangel. */
export function wannWert(datum: Datum, zeitkritisch: boolean): "passt" | "alt" | "kein" {
  if (datum === "kein") return "kein";
  return datum === "alt" && zeitkritisch ? "alt" : "passt";
}

/** Die feste Regel des Konzepts. „Kein Datum“ ist nie „passt“, also höchstens „mit Vorsicht“. */
export function urteilAus(roh: Record<FrageId, string>): Urteil {
  const w = { ...roh, belege: kern(roh.belege) };
  if (w.wer === "fach" && w.belege === "genannt" && w.wozu === "informieren" && w.wann === "passt")
    return "verlaesslich";
  // „Fachleute sagen“ (vage) ist kein Beleg.
  const maengel = [w.wer !== "fach", w.wann !== "passt", w.wozu !== "informieren", w.belege !== "genannt"];
  if (maengel.filter(Boolean).length >= 3) return "nicht";
  if (w.belege !== "genannt" && (w.wer === "unbekannt" || w.wozu === "verkaufen")) return "nicht";
  return "vorsicht";
}

export function werteVon(plan: Bauplan, zeitkritisch: boolean): Record<FrageId, string> {
  return { wer: plan.wer, wann: wannWert(plan.datum, zeitkritisch), wozu: plan.wozu, belege: plan.belege };
}

export function baue(plan: Bauplan, themen: Thema[], typen: Quellentyp[], texte: Text[]): Quelle {
  const thema = themen.find((t) => t.id === plan.thema);
  const typ = typen.find((t) => t.id === plan.typ);
  if (!thema || !typ) throw new Error(`Bauplan passt nicht zu den Daten: ${plan.thema}/${plan.typ}`);
  const titel = {
    informieren: thema.titelInfo,
    unterhalten: thema.titelSpass,
    verkaufen: thema.titelVerkauf,
    ueberzeugen: thema.titelMeinung,
  }[plan.wozu];
  const haupt = {
    informieren: thema.info,
    unterhalten: thema.spass,
    verkaufen: thema.info,
    ueberzeugen: thema.meinung,
  }[plan.wozu];
  const v = plan.variante ?? 0;
  const zweit = v % 2 === 1;
  const wortlaut = (id: string) => text(texte, v % 3 === 0 ? id : `${id}.${v % 3}`);
  const als = typ.belegeAls;
  const belegeWert = als && plan.belege !== "keine" ? als[plan.belege] : plan.belege;
  const person =
    plan.wer === "fach"
      ? { name: zweit ? thema.fachName2 : thema.fachName, rolle: thema.fachRolle }
      : plan.wer === "ohne"
        ? { name: zweit ? thema.ohneName2 : thema.ohneName, rolle: thema.ohneRolle }
        : undefined;
  const inhalt: Record<Rolle, string> = {
    kopf: titel,
    autor: person ? `Von ${person.name}, ${person.rolle}` : typ.autorLeer,
    datum: typ.datumWerte
      ? plan.datum === "kein"
        ? typ.datumWerte.kein
        : `${typ.datumWort} ${typ.datumWerte[plan.datum]}`
      : plan.datum === "kein"
        ? text(texte, "fueller.datum")
        : `${typ.datumWort} ${wortlaut(`datum.${plan.datum}`)}`,
    text: haupt,
    beleg:
      belegeWert === "messung"
        ? (thema.messung ?? thema.beleg)
        : belegeWert === "erfahrung"
          ? (thema.erfahrung ?? thema.vage)
          : plan.belege === "genannt"
            ? thema.beleg
            : plan.belege === "vage"
              ? (typ.vageText ?? (v % 3 === 0 ? thema.vage : text(texte, `vage.${v % 3}`)))
              : (typ.belegLeer ?? text(texte, "fueller.beleg")),
    rand: plan.wozu === "verkaufen" ? thema.werbung : (typ.randText ?? text(texte, "fueller.rand")),
    fuss:
      typ.fussFest ??
      (person ? `${typ.impressumWort} ${person.name}, ${typ.anschrift ?? "Musterweg 4, Musterstadt"}` : typ.fussLeer),
  };
  const stellen = typ.stellen.map((s): Stelle => {
    const rolle = s.rolle as Rolle;
    return {
      rolle,
      name: s.name,
      text: inhalt[rolle],
      ...(s.seite ? { seite: s.seite } : {}),
      ...(rolle === "rand" && plan.wozu === "verkaufen" ? { werbung: true } : {}),
    };
  });
  const werte = { ...werteVon(plan, thema.zeitkritisch), belege: belegeWert };
  const grund = person ? (plan.wer === "fach" ? thema.fachGrund : thema.ohneGrund) : text(texte, "g.unbekannt");
  return {
    plan,
    frage: thema.frage,
    zeitkritisch: thema.zeitkritisch,
    typName: typ.name,
    ...(typ.adresse ? { adresse: thema.adresse } : {}),
    stellen,
    werte,
    belegeWerte: als ? [als.genannt, als.vage, "keine"] : [...WERTE.belege],
    grund,
    orte: {
      // Die Autorzeile ist die Lösung; auch das Impressum zählt, denn dort steht der Name (oder keiner).
      wer: ["autor", "fuss"],
      wann: ["datum"],
      wozu:
        plan.wozu === "verkaufen"
          ? ["rand", "kopf"]
          : plan.wozu === "informieren"
            ? ["text", "kopf", "rand"]
            : ["text", "kopf"],
      belege: ["beleg"],
    },
    urteil: urteilAus(werte),
  };
}
