---
name: app-content
description: Use for any content work in this app - researching, writing, extending, correcting or reviewing its competencies, chapters, pages, rounds, questions, exercises, figures, terms or sources. This app's own content decisions; they take precedence over the generic lernapps content skills. Load it before you change any content.
---

# Content guide of this app

## Curriculum

Deutsch, Lernlandkarte Deutsch (lernapps.net/apps/map/deutsch/), Richtstufe 9/10 (nie in Texten der App nennen). Auftrag: lernapps/apps#1503. Kein Lehrplan nötig.

## Competencies

- K1 `exzerpieren` (Ordner), Baustein `exzerpt` — „Ich kann aus einem Text die für meine Frage wichtigen Stellen herausschreiben (exzerpieren).“
- K2 `zusammenfassen`: sachtext-zusammenfassen — „Ich kann den Inhalt eines längeren Sachtextes knapp und mit eigenen Worten zusammenfassen.“
- K3 `zitieren`: zitieren — „Ich kann Textstellen wörtlich zitieren und mit Anführungszeichen und Zeilenangabe richtig in meinen Text einbauen.“
- K4 `quellen`: quellen-angeben — „Ich kann angeben, aus welchen Büchern und Internetseiten meine Informationen stammen.“
- K5 `falschmeldungen`: falschmeldungen-erkennen — „Ich kann Falschmeldungen erkennen und prüfen, ob eine Nachricht vertrauenswürdig ist.“
- K6 `algorithmen`: algorithmen-und-soziale-medien — „Ich kann erklären, wie Suchmaschinen und soziale Medien mit Nutzerprofilen und Algorithmen auswählen, was ich sehe.“

## Content structure

Stand: 6 Kapitel, 22 Seiten, je Kapitel eine Selbsteinschätzung.
- exzerpieren: frage-und-stellen, woertlich-oder-eigen
- zusammenfassen: basissatz, kernaussagen, eigene-worte
- zitieren: belegen, anpassen, fehler-finden
- quellen: angabe-bauen, finden-und-ordnen
- falschmeldungen: warnzeichen, querlesen-und-bild, falsch-meinung-unbestaetigt
- algorithmen: feed, profil-und-werbung, folgen (endet mit der Abschlussaufgabe `alles-zusammen` über alle Kapitel)

Kapitel: zuerst `das-brauchst-du.yaml` (recap, kurz, höchstens 2 Aufgaben; erster Absatz knüpft an das vorige Kapitel an und sagt, wozu), dann 2–3 Seiten. Anrede „du“, einfache Sprache.

Aufbau jeder Lernseite:
1. Textblock: knüpft an die vorige Seite an, sagt an einer Lage aus dem Leben, wozu (nie „Danach kannst du …“ oder „Hier lernst du …“).
2. `section` `fund`: eine Frage, an der man selbst etwas bemerkt, meist mit Material, vor jeder Definition.
3. `section` `regel`: eine Erklärung im Fließtext, die genau den Fund erklärt. Höchstens ein fetter „Merke:“-Satz. Definition nur für ein neues Fachwort, Tabelle nur als Nachschlageform, keine Box, die den Text wiederholt.
4. `section` `uebung`: begründen und anwenden, leicht nach schwer.
5. Letzte Seite des Kapitels: `open-task` mit Adressat und gedrucktem Material, die Transfer oder Urteil verlangt; 3–4 Punkte nennen den Inhalt, der an diesem Material stehen muss (mit `source`), die Musterlösung erfüllt genau diese.

## Terminology

Exzerpt, Zusammenfassung, Basissatz, Kernaussage, Zitat, Zeilenangabe (Z. 12 / Z. 12 f. / Z. 12–15), Auslassung […], Quellenangabe, Falschmeldung, Algorithmus, Nutzerprofil, Filterblase. Quellenangabe Buch: „Name, Vorname: Titel. Ort: Verlag Jahr, S. x.“ Internet: „Urheber: Titel. Adresse (Abruf: TT.MM.JJJJ).“ Schulen nutzen leicht abweichende Formen; das sagt die App.

## Exercise patterns

- Zitierwerkstatt (`src/components/Zitierwerkstatt.vue`, Daten `src/data/zitate-*.yaml`): Modi waehlen, einbauen, anpassen, pruefen.
- QuellenCheck (K-11), Sortieren, Ordnen, Basissatz, Schreibfahrplan (K-01), FeedSimulator, MarkingExercise (K-16).
- Fragen: gleich viele Optionen, richtige nicht immer an derselben Stelle, Ablenker aus demselben Text.

## Figures

Keine Bilder; die Komponenten zeigen Texte, Karten und Balken. Kein Häkchen als Auswahlzeichen.

## Sources

- Regelwerk 2024 (rechtschreibrat.com): § 76 E3, § 78 E3, § 79.
- Bestäubung: LAVES Institut für Bienenkunde Celle, „Bestäubung – Wieso benötigen wir Honigbienen, um Obst ernten zu können?“ (2010).
- Bienen: R. Menzel, „100 Jahre Schwänzeltanz“, Biologie in unserer Zeit 1/2024 (CC BY-SA 4.0); nobelprize.org, Frisch 1973.
- Schlaf: Paruthi u. a., J Clin Sleep Med 2016 (13–18 Jahre: 8–10 Stunden); Ghotbi u. a., Bundesgesundheitsblatt 2024.
- Filterblase: bpb, „Mythos Filterblase“.
- Sachtexte in `src/texts/` sind eigene Texte (CC BY 4.0). Material mit Sachfakten nennt seine Quelle; Ausgedachtes (Meldungen, Personen, Aushänge, Produkte, Plattformen) ist als solches bezeichnet.

## Adding a chapter or round

Ordner `src/<kapitel>/` mit `chapter.yaml` und Seiten, in `chapters` von `src/app.yaml` eintragen; Kompetenz der Karte nennen; Muster oben nutzen; `npx --no -- lernapps check`. 1 bis 3 der Übungen in `selfAssessment` des Kapitels aufnehmen (Skill `lernapps-explainer-self-assessment`).

## Rules learned from mistakes

- Jede Regel, nach der eine Aufgabe bewertet, steht auf der Seite (z. B. Urteil verlässlich / mit Vorsicht / nicht verlässlich). Kein Wort vor seiner Erklärung (vgl., f., Urheber, Abruf).
- Schreibaufgaben mit Zeilenangabe zeigen den Ausschnitt als Tabelle mit Zeilennummern.
- Zuordnungen haben eine Angabe mehr als Lagen. Richtig/Falsch mit Signalwörtern („sicher“, „immer“) vermeiden: lieber ein Schülersatz mit Fehler als Auswahlfrage.
- Markieraufgaben: `share` so wählen, dass knapp und ganzer Satz gelten; bei zwei Stellen „einzeln markieren“ sagen.
- Reihenfolgen nur dort, wo genau eine sinnvoll ist.
- Zuordnungs-Etiketten neutral und gleich gebaut; die Begründung steht in der Rückmeldung.
- Einzelwahl: immer vier Optionen (Test), die richtige nicht durch Länge erkennbar.
- Die offene Aufgabe nutzt Material, an dem vorher nicht geübt wurde, oder verlangt ein Urteil, das die Seite erklärt hat.
- Zitierwerkstatt: `kern` umfasst die Bedingung, die die Aussage braucht; Satzzeichen zählen; [o]hne gilt, (…) nicht.
