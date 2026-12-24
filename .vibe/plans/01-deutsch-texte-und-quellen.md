---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks: never change a key or a value by hand.
archetype: explainer
phase: commit
prePushFailures: 0
failedChecks: { checks-pass: 4 }
---

# Plan: deutsch-texte-und-quellen, first version

<!--
For you, the assistant. The process is in AGENTS.md; this plan holds the method.
- You write only below Goal, Key decisions, Notes, Answers, Entry draft, Content method and Retrospective, in the
  creator's language. Delete the comment of a section once the section is filled.
- Work on the branch `work`, locally: push nothing before Commit.
-->

*Started 2026-12-24. Explore, Plan, Code, Commit.*

## Goal

Jugendliche wissen bei jeder Information, woher sie kommt: Sie exzerpieren, fassen zusammen, zitieren, geben Quellen an, prüfen Meldungen und erklären, warum ihnen etwas angezeigt wird (lernapps/apps#1503).

## Key decisions

- Archetyp Explainer: erklärende Seiten mit Übungen und eigenen Komponenten; im Auftrag festgelegt.
- Einheiten-App `subject: deutsch`, sechs Kapitel wie im Auftrag.

- `scope`: in `src/app.yaml` und auf jeder Seite, weil die App offene Aufgaben (`open-task`) bekommt.
- Selbsteinschätzung je Kapitel mit 4 Übungen (24 in der App, etwas über dem Richtwert 15 bis 20), damit je geprüfter Seite 2 Aufgaben bleiben (guess).

## Notes

Bausteine (Karte, alle Richtstufe 9/10, alle noch ohne App): Kap. 1 `exzerpt`, 2 `sachtext-zusammenfassen`, 3 `zitieren`, 4 `quellen-angeben` (Strang Schreiben), 5 `falschmeldungen-erkennen`, 6 `algorithmen-und-soziale-medien` (Strang Sich mit Texten und anderen Medien auseinandersetzen).
Vorbilder: deutsch-recherche-referat-lesen (work, 1f14d04), deutsch-medien-entdecken, deutsch-sachlich-schreiben, deutsch-figuren-und-innere-welt, deutsch-lesestrategien.
Regelwerk 2024: Zitat § 79; halbe Anführungszeichen § 79 E2; [Ergänzung] § 76 E3; […] § 78 E3. Die Form der Zeilenangabe ist eine Konvention, keine Regel.
Nicht gelesen: lernapps/apps direkt (kein Zugriff, Spiegel in app-templates genutzt), `.vibe/research-deutsch.md`.

Wege und Fehlvorstellungen (Rückmeldung fängt sie ab):
- exzerpt: erst die Frage, dann Sätze wählen, dann wörtlich / sinngemäß / eigener Gedanke trennen. Falsch: „was interessant ist, gehört ins Exzerpt“.
- sachtext-zusammenfassen: Basissatz, Sätze sortieren (Weglassfrage), eigene Worte, Aufbau. Falsch: Beispiele und eigene Wertung übernehmen.
- zitieren: Stelle zur Aussage wählen, Zitat bauen, anpassen ([…], [Ergänzung], ‚…‘), Fehler finden. Falsch: Wortlaut still ändern.
- quellen-angeben: Angaben in der Quelle finden, Teile ordnen, Liste prüfen. Falsch: „die Adresse reicht“.
- falschmeldungen-erkennen: vier Fragen, Warnzeichen, querlesen, Bildherkunft; falsch / Meinung / unbestätigt. Falsch: „echtes Bild beweist die Meldung“.
- algorithmen-und-soziale-medien: Feed mit offener Regel, vorhersagen, Signale, Anzeigen erkennen, Folgen abwägen. Falsch: „alle sehen dasselbe“, „Filterblase ist bewiesen“.
Umfang: die sechs Bausteine, nur Deutsch. Nicht drin: Markieren/Gliedern (nur Wiederholung), Quellenrecherche, Privatsphäre, Sachtextanalyse.
Sachtexte: eigene Texte für die App (CC BY 4.0), Tatsachen an genannten Quellen geprüft. Vorgesehen: Honigbienen (Nobelpreis-Seite zu K. v. Frisch, Menzel 2024 FU Berlin), Schlaf im Jugendalter (Quelle noch offen). Filterblase: bpb „Mythos Filterblase“. Abgerufen, noch nicht ganz gelesen.

Kapitel und Seiten (Entwurf; je Kapitel zuerst eine Wiederholungsseite mit den genannten Bausteinen, dann 2–4 Seiten):
1 Exzerpieren (`exzerpt`; recap markieren-und-gliedern) · 2 Zusammenfassen (`sachtext-zusammenfassen`; recap inhaltsangabe, sachtext-aufbau) · 3 Zitieren (`zitieren`; recap textbelege-angeben) · 4 Quellenangaben (`quellen-angeben`; recap recherchieren) · 5 Falschmeldungen (`falschmeldungen-erkennen`; recap quellen-pruefen, nachricht-und-kommentar) · 6 Algorithmen (`algorithmen-und-soziale-medien`; recap privatsphaere-im-netz, recherchieren).

Prüfungen (Code): Kind-Prüfer und Fach-Prüfer (ganze App), Fable-Prüfer (Passung, Didaktik, Trivialität, Steigerung), danach Kind und Fach erneut auf die geänderten Stellen. Behoben: vertauschte Rückmeldungen, zwei richtige Antworten, zu enge Markier- und Zitatprüfung, falsche Zeilenangaben, fehlende Regeln auf den Seiten, triviale Aufgaben durch Fälle, Fehlersuchen und Vergleiche ersetzt, Reihenfolge leicht nach schwer, Abschlussaufgabe über alle Kapitel. Die allerletzten Korrekturen sind mit Tests und `lernapps check` geprüft, nicht erneut von einem Prüfer. Offen, klein: Die Zitierwerkstatt prüft nicht jedes Satzzeichen am Rand; echte Plattformen bildet der Feed nicht ab; ob die Aufgaben für Jugendliche zu schwer sind, ist nicht mit echten Lernenden erprobt.

## Explore

<!--
- Find out what the app teaches, for whom, how much and how it looks. Ask; write no code, run no `create`.
- An answer counts only in the creator's words under "Answers". At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Check the start: the folder `.agents/skills/lernapps-app` exists (else stop and tell the creator that the folder
      was not started with `init`), and `git branch --show-current` prints `work` (else `git switch -c work`).
- [x] Load skill `lernapps-app`. Tell the creator in two sentences what a lernapps app is and where it will live,
      and that you do the technical part (GitHub) at the end.
- [x] Interview: ask the topics "Goal" and "Learners" of "Answers".
- [x] Load skill `lernapps-map-assignment` and do what it says: the map's competencies under "Notes", or its
      assignment. A subject without a map: skip this task and say so.
- [x] Load skill `lernapps-exercise-patterns` and read its reference for the subject. Note under "Notes" how learners
      will practise what the goal names.
- [x] Choose the archetype as skill `lernapps-app` says. Write it and its reason under "Key decisions".
- [x] Run `npx --no -- lernapps skills --archetype <name>` with the chosen archetype. It installs the archetype's
      skills and adds the archetype's tasks to this plan.
- [x] Load skill `lernapps-explainer-design`. An explainer has the look of the runtime: write "fixed by the
      archetype" under the topic "Look and feel" of "Answers".
- [x] Interview: ask every other topic of "Answers", in order. Leave out only a topic that an answer of the creator
      already covers, and note which answer. A topic nobody answered is asked once before you write an assumption
      with "(guess)".
- [x] Load skill `lernapps-content-research` and research as it says. Write under "Notes": the strand or subject, the
      competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" which competency goes on which page and which pages form a chapter, as "Map the content" of
      skill `lernapps-explainer-design` says. Per page, name the prerequisites the app does not practise.
- [x] Write under "Notes", one line per competency: how learners get there (they derive it, they do not only read it
      off), and which misconception the feedback catches.
- [x] Write under "Notes" the scope: what is in, what is out and why, the data range (for example "all main-group
      elements", never a silent "1–20"), the languages.
- [x] **Checkpoint:** research. Show in plain words: the strand or why none, the competencies by chapter, the didactic
      approach, the scope, every "(guess)", the sources and what is unchecked, the archetype and its reason. Stop and
      wait. Changes: change them, then ask again.
      Creator: Orchestrator: Ja zu beiden Punkten (K-11 Punkte 3-5 wie vorgeschlagen, Feed-Frage nur im FeedSimulator; Formen der Quellenangabe und Zeilenangabe so, mit Satz dass Schulen abweichen; eine Aufgabe mit zwei vollständigen Formen als richtig). Jugendschlaf: DGSM, KiGGS oder DAK mit Jahr. K-11-Erweiterungen mit Commit melden.

### Answers

<!-- The interview: per topic the creator's answer, in their words. Keep the topics. -->

- Goal: what learners do in the app, what they learn. → Auftrag lernapps/apps#1503.
- Learners: subject, school year, prior knowledge.
- Model and focus: an app of the catalog (https://lernapps.net/apps/llms.txt) as model; what matters most (exercises,
  visualisations, game feel).
- Hurdles: misconceptions and mistakes of the learners; the creator's examples and experiments.
- Content: who writes it (creator, you, from sources); own material (worksheets, tests).
- Amount: how much content in the first version; what comes later.
- Languages: German only, or German and English. Never English only.
- Look and feel: calm like a worksheet, or like a game (colours, praise, effects); dark mode. → fixed by the archetype
- Terms: the creator's words for the main things in the app, used everywhere.
- Finding the app: what teachers and parents would search for.

## Plan

<!--
- Map the confirmed content onto the archetype. No new content questions: a gap in the content goes back to Explore.
- The creator confirms the plan in one read.
-->

### Tasks

- [x] Map the content as "Map the content" of skill `lernapps-explainer-design` says, and write the result under
      "Content method".
- [x] Choose a pattern per competency as skill `lernapps-exercise-patterns` says, and add it to "Content method".
- [x] Add to "Content method" one line per page, as "Engagement" of skill `lernapps-explainer-design` says: the
      opening task, the change of activity, the reward, the story.
- [x] Add the tasks of Code, each one a piece of work that ends in a commit. First the pattern: one complete page or
      screen, `npx --no -- lernapps plan add --at pattern "<task>"`. Then the others, one call each:
      `npx --no -- lernapps plan add --at pages "<task>"`. Each task says what it builds and what it shows.
- [x] Draw a sketch of each screen, component or interactive exercise: a static SVG or image, or the steps with what
      learners see after each. Keep the files in `.vibe/sketches/`.
- [x] Show the creator, short: goal, competencies by chapter, the Code tasks, the sketches, and the content method in
      plain words (what learners see and do, what the app cannot do). At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Orchestrator: Ok zum Plan. Falschmeldungen nur ausgedacht, mit wahren Grenzfaellen; FeedSimulator speichert und fragt nichts, Profile ausgedacht. Weiter mit Musterseite belegen.

### Content method

Seiten (je Kapitel zuerst `das-brauchst-du` als Wiederholung; 22 Seiten):
- K1 `exzerpieren`: frage-und-stellen (Sortieren: beantwortet die Frage ja/nein, Runden = Text × Frage, gleicher Text mit anderer Frage; MarkingExercise) · woertlich-oder-eigen (Sortieren wörtlich/sinngemäß/eigener Gedanke; offene Aufgabe Exzerpt mit Quellenkarte, Fahrplan mit „Deine Frage an den Text“).
- K2 `zusammenfassen`: basissatz (Basissatz bauen/prüfen, erfundene Werkkarten) · kernaussagen (MarkingExercise; Sortieren Kernaussage/Beispiel/Einzelheit/Wertung) · eigene-worte (Frage zu Umformulierungen; Ordnen nach Aufbau; offene Zusammenfassung, Fahrplan).
- K3 `zitieren`: belegen (Zitierwerkstatt: Stelle wählen, Zitat einbauen) · anpassen (Zitierwerkstatt: […], [Ergänzung], ‚…‘) · fehler-finden (Zitierwerkstatt: falsche Zitate; offener Absatz mit zwei Zitaten).
- K4 `quellen`: angabe-bauen (QuellenCheck Modus `quellenangabe`: Buch, Internetseite) · finden-und-ordnen (Angaben auf der Seite finden, Liste ordnen, Lücken; offene Quellenliste; zwei vollständige Formen gelten beide).
- K5 `falschmeldungen`: warnzeichen (QuellenCheck mit Meldungen) · querlesen-und-bild (Merkmale Bildherkunft, andere Quellen) · falsch-meinung-unbestaetigt (Sortieren; offenes Urteil).
- K6 `algorithmen`: feed (FeedSimulator: Auftrag ausführen, vorhersagen, offene Regel) · profil-und-werbung (Signale; FeedSimulator Trefferlisten, Anzeigen erkennen) · folgen (abwägen, Filterblase umstritten; offene Aufgabe).
Jede Seite: Ziel in Ich-Form, Einstiegsaufgabe, Regel, Beispiel, Gegenbeispiel, Übungen leicht → schwer, Pflichtfrage, am Kapitelende offene Aufgabe mit Checkliste und Musterlösung. Optionen wechseln die Stelle (Test/Vorschau).
Daten: `src/texts/` (eigene Sachtexte Bienen, Schlaf; CC BY 4.0), `src/data/*.yaml`. Neue Kapitel: Ordner + `chapters` in app.yaml.
Komponenten: Kopien QuellenCheck/QuelleAnzeige/Quellenbaukasten (recherche-referat-lesen work), Sortieren, Ordnen, Basissatz (+ Feld Quelle), Zufall (sachlich-schreiben), Schreibfahrplan/-Anzeige (maerchen + zusatz), TextReader/MarkingExercise (K-16, Plattform). Neu: Zitierwerkstatt (prüft Wortlaut, Kennzeichnung, Zeile; kein Freitext darüber hinaus), FeedSimulator (Gewicht je Thema, offene Regel; bildet echte Plattformen nicht ab). Die App prüft keine freien Texte.
Entwurf der Oberflächen: `.vibe/sketches/`.
<!-- An explainer: per figure, model and component its learning action in two to four sentences
(`explainer-representation-explained`); per page its prerequisites the app does not practise, and which get a recap
page, which a link. -->

Einstieg, Wechsel, Lohn, Geschichte (je Seite gleich gebaut): Einstieg ist eine erste Aufgabe an einer Recherchefrage des Kapitels (K1 Wie verständigen sich Bienen?, K2 Warum tanzen Bienen?, K3 Warum sind Jugendliche morgens müde?, K4 eigene Quellenliste zum Bienenreferat, K5 eine Meldung im Gruppenchat, K6 ein Feed am Abend); Wechsel lesen, tun, prüfen; Lohn: ein Stück eigener Text oder ein Urteil; das Kapitel endet mit offener Aufgabe und Rückblick. Keine erfundenen Kinder, sondern Fälle mit Material.

## Code

<!--
- Build the app, locally on `work`, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
-->

### Tasks

- [x] Load skill `lernapps-cli`. Create the app as its section "Create" says:
      `npx --no -- lernapps create --archetype explainer`.
- [x] Fill the content guide `.agents/skills/app-content/SKILL.md` from "Notes" and "Content method": every heading,
      no "FILL IN" left. Commit it before any content.
- [x] Load skill `lernapps-explainer`.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Muster: Seite zitieren/belegen mit Text, Zitierwerkstatt (waehlen, einbauen), Sachtext, Fragen und Recap; zeigt Aufbau aller Seiten
<!-- tasks: pattern (1 added): the one page or screen that is the pattern for the others -->
- [x] Load skill `lernapps-learner-check` and do its learner check on the pattern page. Fix what it finds.
- [x] Do the subject check of skill `lernapps-learner-check` on the pattern page. Fix what it finds.
- [x] **Checkpoint:** the pattern page. Show the creator the page and ask whether the others may follow it. Stop
      and wait. A change: change the pattern first.
      Creator: Orchestrator: Ja, die anderen Seiten folgen diesem Muster. Zuordnungen bekommen eine Angabe mehr als Lagen (gilt für alle).
- [x] K3 übrige Seiten (anpassen, fehler-finden)
- [x] K1 Exzerpieren
- [x] K2 Zusammenfassen
- [x] K4 Quellenangaben mit QuellenCheck Modus quellenangabe
- [x] K5 Falschmeldungen
- [x] K6 Algorithmen mit FeedSimulator
- [x] Selbsteinschätzungen, Glossar, Prüfer Kind und Fach, Fable-Prüfer, Korrekturen
<!-- tasks: pages (7 added): the other pages or screens, after the pattern -->
- [x] Update the content guide so that it describes the app as built (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every screen and state, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.
      Compare each with its sketch.
- [x] Do the whole-app check of skill `lernapps-learner-check`. Fix what it finds; write under "Notes" what.
- [x] Do the subject check of skill `lernapps-learner-check` on all pages. Fix what it finds; write under "Notes" what.

## Commit

<!--
- Put the app on GitHub, publish it with the creator's yes, then list it. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
- The creator asked to stop before publishing (a trial): stop here and say so.
-->

### Tasks

- [x] Load skill `lernapps-explainer-self-assessment`. Add the self-assessment as it says, or write under "Key
      decisions" why the app has none. Commit.
- [x] Load skill `lernapps-github`. Set up the repository and Pages as it says.
- [x] Push `work`, open the preview pull request and see its checks to green, as skill `lernapps-github` says.
- [x] **Checkpoint:** publish. Show what the app does and the preview link from the comment "Vorschau der App". Ask
      whether it may go online. Stop and wait for the yes.
      Creator: Alles darf nach den letzten Überarbeitungen nach Fable Review Live gehen (stehendes Ja des Creators, übermittelt und gemergt durch die Orchestrator-Session)
- [x] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says, and confirm at the address it names that
      the app shows.
- [x] (skipped: übernimmt der Orchestrator) Load skill `lernapps-listing`. Write the entry under "Entry draft" as it says, with the creator's answer to
      "Finding the app".
- [x] Fill the retrospective.
- [x] (skipped: übernimmt der Orchestrator (kleiner PR statt Push auf main)) Commit this plan on `main` and push it: the listing check and the review read it there.
- [x] **Checkpoint:** list. Open the listing pull request as skill `lernapps-listing` says, without asking first: the
      pull request is the review. See it to "bestanden", then show the creator the pull request and its result.
      Creator: Antwort der Orchestrator-Session: Pages/Katalog übernimmt der Orchestrator. Aus dieser Session kein Listing-Pull-Request.
- [x] (skipped: übernimmt der Orchestrator (kleiner PR statt Push auf main)) If the plan changed since its last push, commit it on `main` and push again.

### Entry draft

<!-- YAML valid against the entry schema the listing skill names. Only known values, never invented. -->

```yaml
# Entwurf für den Katalog; `creator` und `commit` trägt ein, wer den Eintrag öffnet (nach dem Merge).
title: Texte und Quellen
subject: deutsch
grades: [9, 10]
summary: >-
  Du schreibst Stellen aus Texten heraus, fasst zusammen, zitierst und gibst Quellen an. Du prüfst Meldungen und
  spielst nach, wie ein Feed Beiträge auswählt. Jede Aufgabe gibt sofort eine Rückmeldung.
url: https://lernapps.net/deutsch-texte-und-quellen/
keywords: [Exzerpt, Zusammenfassung, Zitieren, Quellenangabe, Falschmeldungen, Fake News, Algorithmus, Filterblase]
source: https://github.com/lernapps/deutsch-texte-und-quellen
fitness:
  account: false
  install: false
  storage: device
  thirdParty: none
  checked: false
```

## Retrospective

<!-- At the end of Commit, before the listing pull request. Facts, short, no names. Read by review and evals. -->

### Phases reached

Commit, veröffentlicht: Recherche, Plan, Musterseite und Veröffentlichen bestätigt. Der Katalogeintrag liegt bei der Orchestrator-Session.

### Creator turns after the plan

0 Nachrichten eines Menschen. Antworten der Orchestrator-Session zur Musterseite (Zuordnungen mit einer Angabe mehr als Lagen) und zum Veröffentlichen.

### Where I had to guess

- Selbsteinschätzung: 4 Übungen je Kapitel, 24 insgesamt, über dem Richtwert.
- Katalog: Klassen 9 und 10 aus der Richtstufe.
- Urteil „verlässlich / mit Vorsicht / nicht verlässlich“: Regel aus der übernommenen Komponente, jetzt auf der Seite erklärt.
- Form der Quellenangabe und Zeilenangabe: Konvention dieser App, Schulen weichen ab.
- Ob die schwereren Aufgaben für Jugendliche passen, ist nicht mit echten Lernenden erprobt.
