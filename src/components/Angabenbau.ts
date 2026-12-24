// Die Logik des Modus „quellenangabe“ von QuellenCheck (K-11): Aus einer gezeigten Quelle wird Teil für Teil die
// Quellenangabe zusammengesetzt. Erweiterung für lernapps/deutsch-texte-und-quellen (lernapps/apps#1503).
// Form: Buch „Name, Vorname: Titel. Ort: Verlag Jahr, S. x.“, Internet „Urheber: Titel. Adresse (Abruf: TT.MM.JJJJ).“

import { fuellen, mischen, zufall } from "./Zufall.ts";

export interface Angabe {
  /** @verbatim */
  id: string;
  /** @verbatim */
  art: "buch" | "internet";
  /** Wie es in der Angabe steht, z. B. „Lind, Mara“. */
  urheber: string;
  /** Wie es auf der Quelle steht, z. B. „Mara Lind“. */
  urheberQuelle: string;
  titel: string;
  ort?: string | undefined;
  verlag?: string | undefined;
  jahr?: string | undefined;
  seite?: string | undefined;
  adresse?: string | undefined;
  abruf?: string | undefined;
}

export interface AngabeTexte {
  aufgabeBuch: string;
  aufgabeInternet: string;
  quelle: string;
  buch: string;
  internet: string;
  umschlag: string;
  autor: string;
  impressum: string;
  stelle: string;
  stelleText: string;
  adresse: string;
  abrufName: string;
  abrufText: string;
  deine: string;
  vorrat: string;
  leer: string;
  /** Rückmeldung mit {art}. */
  falsch: string;
  /** Rückmeldung mit {teil}. */
  fremd: string;
  /** Rückmeldung mit {art}. */
  fehlt: string;
  unbeantwortet: string;
  artUrheber: string;
  artTitel: string;
  artOrt: string;
  artVerlag: string;
  artJahr: string;
  artSeite: string;
  artAdresse: string;
  artAbruf: string;
}

export type TeilArt = "urheber" | "titel" | "ort" | "verlag" | "jahr" | "seite" | "adresse" | "abruf" | "fremd";

export interface Baustein {
  id: string;
  text: string;
  art: TeilArt;
}

export interface AngabeAufgabe {
  quelle: Angabe;
  /** Alle Bausteine zur Wahl, gemischt. */
  bausteine: Baustein[];
  /** Die Kennungen in der richtigen Folge. */
  folge: string[];
}

/** Die Bausteine der richtigen Angabe in ihrer Reihenfolge. */
export function teileVon(a: Angabe): Baustein[] {
  const b = (art: TeilArt, text: string): Baustein => ({ id: art, art, text });
  const anfang = [b("urheber", `${a.urheber}:`), b("titel", `${a.titel}.`)];
  if (a.art === "internet") return [...anfang, b("adresse", a.adresse ?? ""), b("abruf", `(Abruf: ${a.abruf}).`)];
  return [
    ...anfang,
    b("ort", `${a.ort}:`),
    b("verlag", a.verlag ?? ""),
    b("jahr", `${a.jahr},`),
    b("seite", `S. ${a.seite}.`),
  ];
}

/** Bausteine, die nicht in die Angabe gehören: typische Fehler. */
export function ablenker(a: Angabe): Baustein[] {
  const texte =
    a.art === "buch" ? [`${a.urheberQuelle}:`, "S. 1–200.", "Buchladen am Markt"] : ["Suchmaschine", "Abruf: heute"];
  return texte.map((text, i) => ({ id: `fremd${i + 1}`, art: "fremd", text }));
}

export function baueAufgabe(seed: number, angaben: readonly Angabe[]): AngabeAufgabe {
  const next = zufall(seed);
  next();
  const quelle = angaben[Math.floor(next() * angaben.length)] as Angabe;
  const richtig = teileVon(quelle);
  const bausteine = mischen([...richtig, ...ablenker(quelle)], next);
  return { quelle, bausteine, folge: richtig.map((t) => t.id) };
}

export const angabeText = (a: Angabe): string =>
  teileVon(a)
    .map((t) => t.text)
    .join(" ");

export const stimmt = (auf: AngabeAufgabe, teile: readonly string[] | undefined): boolean =>
  teile !== undefined && teile.join() === auf.folge.join();

const artName = (t: AngabeTexte, art: string): string =>
  ({
    urheber: t.artUrheber,
    titel: t.artTitel,
    ort: t.artOrt,
    verlag: t.artVerlag,
    jahr: t.artJahr,
    seite: t.artSeite,
    adresse: t.artAdresse,
    abruf: t.artAbruf,
  })[art] ?? art;

export function grund(auf: AngabeAufgabe, teile: readonly string[], t: AngabeTexte): string | undefined {
  if (stimmt(auf, teile)) return undefined;
  const fremd = auf.bausteine.find((b) => b.art === "fremd" && teile.includes(b.id));
  if (fremd) return fuellen(t.fremd, { teil: fremd.text });
  const i = auf.folge.findIndex((id, n) => teile[n] !== id);
  return fuellen(i >= teile.length ? t.fehlt : t.falsch, { art: artName(t, auf.folge[i] ?? "") });
}

/** Die Stellen der gezeigten Quelle, für QuelleAnzeige. */
export function stellenVon(a: Angabe, t: AngabeTexte): { rolle: string; name: string; text: string }[] {
  const kopf = [
    { rolle: "kopf", name: t.umschlag, text: a.titel },
    { rolle: "autor", name: t.autor, text: a.urheberQuelle },
  ];
  if (a.art === "internet")
    return [
      ...kopf,
      { rolle: "rand", name: t.adresse, text: a.adresse ?? "" },
      { rolle: "datum", name: t.abrufName, text: fuellen(t.abrufText, { datum: a.abruf ?? "" }) },
    ];
  return [
    ...kopf,
    { rolle: "fuss", name: t.impressum, text: `${a.verlag}, ${a.ort}, ${a.jahr}` },
    { rolle: "text", name: t.stelle, text: fuellen(t.stelleText, { seite: a.seite ?? "" }) },
  ];
}
