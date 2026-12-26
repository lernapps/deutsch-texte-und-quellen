---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks. Never change a key or a value by hand.
# Archetype, as in the app's first plan. Allowed values: explainer, interactive, quiz.
archetype: explainer
# Current phase. Allowed values: explore, plan, code, commit.
phase: commit
# prePushFailures: failed pre-push runs of this increment, written by the hook.
prePushFailures: 0
# failedChecks: failed rules and runs, written by lernapps check and the hooks.
failedChecks: { checks-pass: 3 }
---

# Increment: ueberarbeitung

<!--
For you, the assistant. One increment of a published app: new competencies, chapters, pages, rounds, questions, or a
correction. The process is in AGENTS.md; this plan holds the method.
- `npx --no -- lernapps plan next` prints the task to do now, `plan done` ticks it and prints the next one.
- You write only below Goal, Key decisions, Notes, Answers, Content method and Retrospective, in the creator's
  language. Delete the comment of a section once the section is filled.
- The first version's decisions stand: archetype, content method, content guide. Never change an earlier plan.
- Work on the branch `increment/<NN>-<short name>`. Until Commit everything is local: push nothing.
-->

*Started 2026-12-26. Explore, Plan, Code, Commit.*

## Goal

Jede Seite sagt, wozu sie da ist, führt über einen Fund zu einer zusammenhängenden Erklärung, und jedes Kapitel endet mit einer konkreten offenen Aufgabe (Nachtrag 7, lernapps/apps#1503).

## Key decisions

- Branch `ueberarbeitung` statt `increment/02-…`: Auftrag der Orchestrator-Session.
- Updater-PR #3 bleibt liegen, deshalb kein `lernapps update` in diesem Zuwachs: Auftrag.
- Keine neuen Fakten, Quellen, Komponenten oder Bausteine; neues Übungsmaterial ist ausgedacht.

## Notes

Bestand: 6 Kapitel, 22 Seiten. 16 Lernseiten werden umgebaut, 6 Wiederholungsseiten nur im Anschluss und Wozu angepasst.
Befund auf allen Lernseiten: Einstieg „Danach kannst du …“ statt Anschluss und Wozu; Regel als Tabelle und Notizboxen statt Erklärung; kein Fund vor der Erklärung; offene Aufgaben ohne Adressat oder Lage (K1, K2, K4, K6) und mit Form-Checklisten.
Dazu: Zuordnung `zeichen-zuordnen` hat zugeschnittene Etiketten („[Frisch] direkt nach ‚er‘“).
Vorbild: Kapitel „Wandel“ in lernapps/deutsch-sprache-und-wirkung (Branch work).
Didaktik je Seite: Anschluss und Wozu an einer Lage → Fund als Frage → Erklärung im Fließtext zum Fund (höchstens ein Merksatz, Definition nur für neues Wort, Tabelle nur als Nachschlageform) → Begründen und Anwenden → am Kapitelende offene Aufgabe mit Adressat, Material, inhaltlicher Checkliste, Musterlösung.
Offene Aufgaben neu: K1 Exzerpt für die Klassensprecherin zum späteren Schulbeginn; K2 Zusammenfassung des Schlaftextes für eine Mitschülerin, die ihn nicht kennt (bisher wurde nur der Bienentext geübt); K3 Rückmeldung zu einem fremden Absatz mit Sinnfehler; K4 Quellenliste aus Notizen, eine davon nicht angebbar; K5 Antwort auf eine Familienchat-Nachricht mit Falschem, Meinung und Unbestätigtem; K6 Antwort an den Bruder über seinen Feed, und als Abschluss eine Antwort im Klassenchat.
Umfang: nur Deutsch, Aufbau und Ids der Selbsteinschätzung bleiben.

## Explore

<!--
- All content questions belong here; Plan maps the answers onto the app. Ask; write no code.
- Skip what earlier answers or the app already tell. At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Read the README of the archetype's template (its path is in skill `lernapps-app`): what the app can do now.
      Tell the creator what is new, if it matters for this increment.
- [x] Load the content guide `.agents/skills/app-content/SKILL.md` and read the earlier plans in `.vibe/plans/`: what
      the app teaches, how its content is made, what is open.
- [x] (skipped: Auftrag steht in lernapps/apps#1503 und Nachtrag 7) Interview, one topic per question, the creator's words under "Answers": which competencies, chapters or rounds,
      for which school years; hurdles and examples; the amount; any change of look and feel or of terms. No answer:
      ask once more, then write your assumption with "(guess)".
- [x] (skipped: keine neuen Bausteine, Fakten oder Quellen) Load skill `lernapps-content-research`. Research what the content guide does not cover. Write under "Notes":
      the new competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" the didactic approach per competency and the scope (in, out, data range).
- [x] (skipped: keine neue Art von Inhalt) The increment needs a kind of content the guide does not cover (a new page structure, screen, component or kind
      of exercise): load skills `lernapps-explainer-design` and `lernapps-exercise-patterns`. Else skip this task.
- [x] **Checkpoint:** research. Show in plain words: the new competencies by chapter, the didactic approach, the
      scope, every "(guess)", the sources and what is unchecked. Stop and wait. Changes: change them, then ask again.
      Creator: Orchestrator: Ja zu Recherche und Plan. Sachfakten im Material nennen eine Quelle; Ausgedachtes ist als solches bezeichnet. Weiter bis Fertig ohne Zwischenstopp.

### Answers

<!-- The creator's answers, in their words, one bullet each. -->

## Plan

<!--
- Map the new content onto the app with the guide's patterns. The creator confirms the plan in one read.
- After the yes you work on your own.
-->

### Tasks

- [x] (skipped: keine neuen Bausteine; die Slices sind die sechs Kapitel) Load skill `lernapps-content-growth`. Add the tasks of Code as slices, one per competency, in the guide's
      order, one call each: `npx --no -- lernapps plan add --at slices "<task>"`. Say in each which sub-agent may
      write it in parallel, if any.
- [x] Write "Content method": the guide's patterns, figures and components per slice. Anything new: map it as skill
      `lernapps-explainer-design` says, and say why the guide's patterns do not fit.
- [x] (skipped: keine neue Komponente oder Übung) Draw a sketch of each new component or interactive exercise, in `.vibe/sketches/`.
- [x] Show the creator, short: goal, new competencies by chapter, slices; in plain words what learners see and do and
      what is new. At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Orchestrator: Ja zu Recherche und Plan. Sachfakten im Material nennen eine Quelle; Ausgedachtes ist als solches bezeichnet. Weiter bis Fertig ohne Zwischenstopp.

### Content method

Muster des Leitfadens und vorhandene Komponenten, unverändert. Neu ist nur der Seitenaufbau nach Nachtrag 7 (Notes). Keine neue Figur, Komponente oder Übungsart; Voraussetzungen wie bisher auf den Wiederholungsseiten.

## Code

<!--
- Build locally on the branch, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
- What you cannot decide: choose, write it under "Key decisions" with "(guess)", go on.
- The creator asks for a change: say your reading in one sentence first.
-->

### Tasks

- [x] `git switch -c increment/<NN>-<short name>` from `main`. Commit this plan on it.
- [x] (skipped: offener Updater-PR #3 bleibt liegen (Auftrag)) Load skill `lernapps-cli`. Update the app as its section "Update" says. Commit the update alone and fix its
      findings before any content. The update replaces the `lernapps-*` skills: read again those you use.
- [x] Load skill `lernapps-explainer` and the content guide.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] (skipped: scope besteht schon und bleibt) Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Kapitel Exzerpieren umbauen (Anschluss, Fund, Erklärung, offene Aufgabe)
- [x] Kapitel Zusammenfassen umbauen (Anschluss, Fund, Erklärung, offene Aufgabe)
- [x] Kapitel Zitieren umbauen (Anschluss, Fund, Erklärung, offene Aufgabe)
- [x] Kapitel Quellen angeben umbauen (Anschluss, Fund, Erklärung, offene Aufgabe)
- [x] Kapitel Falschmeldungen umbauen (Anschluss, Fund, Erklärung, offene Aufgabe)
- [x] Kapitel Algorithmen umbauen (Anschluss, Fund, Erklärung, offene Aufgabe)
<!-- tasks: slices (6 added): one per competency, as written in Plan -->
- [x] A new pattern: load skill `lernapps-learner-check`, do its learner check on the page. Fix what it finds.
- [x] Do the learner check of skill `lernapps-learner-check` on each new or changed chapter or round, with its
      whole-app brief. Fix what it finds.
- [x] A new pattern: do the subject check of skill `lernapps-learner-check` on the page. Fix what it finds.
- [x] **Checkpoint:** the pattern page, after the first slice. Show it to the creator. A new pattern: ask whether
      the others may follow it, and wait.
      Creator: Orchestrator: Weiter bis Fertig ohne Zwischenstopp.
- [x] Update the content guide so that it describes the app as it is now (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every changed screen, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.

## Commit

<!--
- Publish with the creator's yes. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
-->

### Tasks

- [x] If pages or exercises changed, load skill `lernapps-explainer-self-assessment` and update the self-assessment
      as it says. Commit.
- [x] Load skill `lernapps-github`. Push the branch, open the preview pull request and see its checks to green, as it
      says.
- [x] **Checkpoint:** publish. Show what the increment adds and the preview link. Ask whether it may go online. Stop
      and wait for the yes.
      Creator: guck Dir die PRs an und merge, wenn es für Dich schlüssig ist (Creator, weitergegeben von der Orchestrator-Session, die PR #4 gemergt hat)
- [x] Load skill `lernapps-commit`. Publish as skill `lernapps-github` says: the pull request squash-merged into
      `main`, the run of `Pages` watched to its end.
- [x] Open the address the job `deploy` printed and confirm the new content. Never use a derived address.
- [x] (skipped: entry unchanged) The app is listed and its entry changes (school years, summary): load skill `lernapps-listing` and write the
      changed entry. Else skip this task.
- [x] Fill the retrospective.
- [x] (skipped: kein Push auf main (Auftrag): der Plan kommt mit dem Abschluss-PR) Commit this plan on `main` and push it. A push of only `.vibe/` publishes nothing.
- [x] (skipped: entry unchanged) The entry changed: open the pull request to the catalog as skill `lernapps-listing` says, without asking first,
      and see it to "bestanden". Else skip this task: `npx --no -- lernapps plan skip "entry unchanged"`.
- [ ] **Checkpoint:** list. Tell the creator the result: the pull request and its result, or, when the entry did not
      change, that the catalog takes over the app by itself. Tick it with their reply.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

## Retrospective

<!-- At the end of Commit. Facts, short, no names. Read by review and evals. -->

### Phases reached

Commit: Recherche, Plan und Veröffentlichung bestätigt. PR #4 gemergt und veröffentlicht; ein kleiner
Abschluss-PR gleicht danach die Längen der Antwortoptionen an.

### Creator turns after the plan

Eine, weitergegeben von der Orchestrator-Session: Freigabe zum Mergen.

### Where I had to guess

- „Text für diese App“ bleibt als Urheber der eigenen Übungstexte stehen (Prüferfund, nicht geändert).
- Der Schreibfahrplan bleibt auf der Exzerpt-Seite und ist jetzt an die Exzerpt-Aufgabe gebunden.
- Die letzten Korrekturen nach der Abschlussprüfung hat kein zweiter Prüfer gelesen.
- Richtige Antwort am längsten: auf höchstens ein Viertel der Fragen begrenzt (jetzt 4 von 33), nicht auf null.
- Nicht mit echten Lernenden erprobt.
