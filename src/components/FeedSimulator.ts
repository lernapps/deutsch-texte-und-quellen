// Die Logik von FeedSimulator.vue, eigene Komponente dieser App (lernapps/apps#1503, Kapitel Algorithmen).
// Ein erfundener Feed mit offener, einfacher Regel: Jedes Thema hat ein Gewicht (Start 2). Like +3, bis zum Ende
// ansehen +1, überspringen −1, nie unter 1. Die nächsten 10 Beiträge verteilen sich nach den Gewichten. Echte
// Plattformen nutzen viele weitere Signale und legen ihre Regeln nicht offen. Nichts wird gespeichert.

import { fuellen, mischen, zufall } from "./Zufall.ts";

export type Reaktion = "like" | "ansehen" | "ueberspringen";
export const reaktionen: Reaktion[] = ["like", "ansehen", "ueberspringen"];
export const PUNKTE: Record<Reaktion, number> = { like: 3, ansehen: 1, ueberspringen: -1 };
export const START = 2;

export type ThemaId = "tiere" | "sport" | "kochen" | "musik";

export interface Thema {
  /** @verbatim */
  id: string;
  name: string;
}

export interface Beitrag {
  /** @verbatim */
  id: string;
  /** @verbatim */
  thema: string;
  titel: string;
}

/** Eine erfundene Person und wie sie auf jedes Thema reagiert. */
export interface Profil {
  /** @verbatim */
  id: string;
  name: string;
  /** Die Beschreibung, aus der sich die Reaktionen ergeben. */
  beschreibung: string;
  /** Die Reaktion je Thema (Feldname: Kennung des Themas). @verbatim */
  tiere: Reaktion;
  /** @verbatim */
  sport: Reaktion;
  /** @verbatim */
  kochen: Reaktion;
  /** @verbatim */
  musik: Reaktion;
}

export interface Texte {
  auftrag: string;
  regel: string;
  like: string;
  ansehen: string;
  ueberspringen: string;
  vorhersage: string;
  nachher: string;
  vorher: string;
  danach: string;
  thema: string;
  gewicht: string;
  anteil: string;
  unbeantwortet: string;
  /** Rückmeldung mit {titel}. */
  falschReaktion: string;
  falschVorhersage: string;
  hinweisEcht: string;
}

export interface Props {
  themen: Thema[];
  beitraege: Beitrag[];
  profile: Profil[];
  texte: Texte;
}

export interface Task {
  profil: string;
  posts: string[];
  /** Je Beitrag die Reaktion laut Profil. */
  soll: Record<string, Reaktion>;
  themen: string[];
  gewichte: Record<string, number>;
  /** Die nächsten zehn Beiträge je Thema. */
  anteil: Record<string, number>;
  /** Das Thema mit dem größten Gewicht. */
  top: string;
}

export interface Answer {
  reaktion: Record<string, Reaktion>;
  vorhersage: string;
}

/** Die Gewichte nach den Reaktionen auf die Beiträge. */
export function gewichte(
  themen: readonly string[],
  posts: readonly Beitrag[],
  r: Record<string, Reaktion>,
): Record<string, number> {
  const g: Record<string, number> = Object.fromEntries(themen.map((t) => [t, START]));
  for (const p of posts) {
    const x = r[p.id];
    if (x) g[p.thema] = Math.max(1, (g[p.thema] ?? START) + PUNKTE[x]);
  }
  return g;
}

/** Verteilt zehn Beiträge im Verhältnis der Gewichte (größte Reste zuerst). */
export function verteile(g: Record<string, number>, n = 10): Record<string, number> {
  const summe = Object.values(g).reduce((a, b) => a + b, 0);
  const roh = Object.entries(g).map(([id, w]) => ({ id, q: (w * n) / summe }));
  const out: Record<string, number> = Object.fromEntries(roh.map((x) => [x.id, Math.floor(x.q)]));
  let rest = n - Object.values(out).reduce((a, b) => a + b, 0);
  for (const x of [...roh].sort((a, b) => (b.q % 1) - (a.q % 1))) {
    if (rest <= 0) break;
    out[x.id] = (out[x.id] as number) + 1;
    rest--;
  }
  return out;
}

export function generate(seed: number, props: Props): Task {
  const next = zufall(seed);
  next();
  const themen = props.themen.map((t) => t.id);
  for (let versuch = 0; ; versuch++) {
    const profil = props.profile[Math.floor(next() * props.profile.length)] as Profil;
    // Jedes Thema kommt vor, dazu zwei weitere.
    const einer = themen.map((t) =>
      mischen(
        props.beitraege.filter((b) => b.thema === t),
        next,
      ),
    );
    const erste = einer.map((l) => l[0] as Beitrag);
    const weitere = mischen(
      einer.flatMap((l) => l.slice(1)),
      next,
    ).slice(0, 2);
    const posts = mischen([...erste, ...weitere], next);
    const soll = Object.fromEntries(posts.map((p) => [p.id, profil[p.thema as ThemaId]]));
    const g = gewichte(themen, posts, soll);
    const max = Math.max(...Object.values(g));
    const beste = themen.filter((t) => g[t] === max);
    if (beste.length === 1 || versuch > 50)
      return {
        profil: profil.id,
        posts: posts.map((p) => p.id),
        soll,
        themen,
        gewichte: g,
        anteil: verteile(g),
        top: beste[0] as string,
      };
  }
}

export function check(task: Task, answer: Answer | undefined): boolean {
  if (!answer) return false;
  return task.posts.every((id) => answer.reaktion?.[id] === task.soll[id]) && answer.vorhersage === task.top;
}

export function solution(task: Task): Answer {
  return { reaktion: { ...task.soll }, vorhersage: task.top };
}

export function wrong(task: Task): Answer {
  const a = solution(task);
  return { ...a, vorhersage: task.themen.find((t) => t !== task.top) as string };
}

export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  if (!answer || check(task, answer)) return undefined;
  const id = task.posts.find((p) => answer.reaktion?.[p] !== task.soll[p]);
  if (id !== undefined)
    return fuellen(props.texte.falschReaktion, { titel: props.beitraege.find((b) => b.id === id)?.titel ?? id });
  return props.texte.falschVorhersage;
}

export function unanswered(props: Props, _lang?: string): string {
  return props.texte.unbeantwortet;
}

export function describe(task: Task, props: Props, _lang?: string): { task: string; solution: string } {
  const t = props.texte;
  const profil = props.profile.find((p) => p.id === task.profil) as Profil;
  const thema = (id: string) => props.themen.find((x) => x.id === id)?.name ?? id;
  const posts = task.posts.map((id) => props.beitraege.find((b) => b.id === id) as Beitrag);
  return {
    task: [
      `${t.auftrag} ${profil.beschreibung}`,
      "",
      t.regel,
      "",
      ...posts.map((p) => `- ${thema(p.thema)}: ${p.titel}`),
      "",
      t.vorhersage,
    ].join("\n"),
    solution: [
      ...posts.map((p) => `- ${p.titel}: ${t[task.soll[p.id] as Reaktion]}`),
      `- ${t.vorhersage} ${thema(task.top)}`,
    ].join("\n"),
  };
}

export const about = {
  task: "Ein erfundener Feed. Das Kind reagiert auf jeden Beitrag so, wie es das erfundene Profil verlangt, und sagt voraus, welches Thema danach am häufigsten kommt.",
  answer: "Je Beitrag eine Reaktion (Like, ansehen, überspringen) und ein Thema als Vorhersage.",
  correct: "Richtig, wenn alle Reaktionen zum Profil passen und das Thema mit dem größten Gewicht gewählt ist.",
  mistakes: ["Die Regel nicht angewendet: Überspringen senkt das Gewicht.", "Likes und Ansehen gleich gezählt."],
};
