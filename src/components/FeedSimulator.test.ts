import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import themenRaw from "../data/feed-themen.yaml?raw";
import beitraegeRaw from "../data/feed-beitraege.yaml?raw";
import profileRaw from "../data/feed-profile.yaml?raw";
import {
  check,
  describe,
  generate,
  gewichte,
  reason,
  solution,
  verteile,
  wrong,
  type Beitrag,
  type Profil,
  type Props,
  type Thema,
  type ThemaId,
} from "./FeedSimulator.ts";

const texte = new Proxy({} as Props["texte"], { get: (_, k) => String(k) });
const props: Props = {
  themen: parse(themenRaw) as Thema[],
  beitraege: parse(beitraegeRaw) as Beitrag[],
  profile: parse(profileRaw) as Profil[],
  texte,
};

test("Profile nennen jedes Thema, Beiträge gibt es je Thema mindestens zwei", () => {
  for (const t of props.themen) {
    for (const p of props.profile) expect(p[t.id as ThemaId], p.id).toBeTruthy();
    expect(props.beitraege.filter((b) => b.thema === t.id).length, t.id).toBeGreaterThanOrEqual(2);
  }
});

test("Gewichte nie unter 1, zehn Beiträge gesamt", () => {
  const g = gewichte(
    ["a", "b"],
    [
      { id: "1", thema: "a", titel: "" },
      { id: "2", thema: "a", titel: "" },
    ],
    {
      "1": "ueberspringen",
      "2": "ueberspringen",
    },
  );
  expect(g).toEqual({ a: 1, b: 2 });
  expect(Object.values(verteile({ a: 8, b: 3, c: 1 })).reduce((x, y) => x + y, 0)).toBe(10);
});

test("viele Startwerte: eindeutiges Thema vorn, Lösung richtig, falsch falsch", () => {
  for (let seed = 1; seed <= 300; seed++) {
    const task = generate(seed, props);
    const max = Math.max(...Object.values(task.gewichte));
    expect(Object.values(task.gewichte).filter((w) => w === max).length, String(seed)).toBe(1);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    expect(reason(task, wrong(task), props)).toBe("falschVorhersage");
    expect(describe(task, props).solution).toBeTruthy();
  }
});
