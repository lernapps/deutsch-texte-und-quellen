<!-- Kopie in lernapps/deutsch-schule-und-beruf (E27) aus lernapps/deutsch-sachlich-schreiben (E20, work, Commit b65d70c): src/components/Schreibfahrplan.vue. -->
<!-- Erweitert für E27 (lernapps/apps#1502): `zusatz` je Station auch im Übungsmodus. -->
<!-- Kopie in lernapps/deutsch-sachlich-schreiben (E20) aus deutsch-vortragen-und-szenen-spielen (work, Commit 177e8c9), Code unverändert: src/components/Schreibfahrplan.vue. -->
<script setup lang="ts">
// Herkunft: lernapps/deutsch-maerchen-fabeln-sagen (Commit 5ca4f5c), src/components/Schreibfahrplan.vue. Zuerst gebaut nach K-01
// Schreibfahrplan (lernapps/app-templates, Branch konzepte/deutsch, docs/konzepte/K-01-schreibfahrplan.md).
//
// Modus zuordnen: Oben der Auftrag als Karte (Anlass, Adressat, Schreibform), darunter die Linie mit vier Haltestellen
// (Nummer, Name, Leitfrage). Karten liegen darunter; das Kind tippt eine Karte an und dann eine Haltestelle (oder die
// Ziffer 1 bis 4). Eine gelegte Karte trägt ihre Stationsnummer als Text; antippen schickt sie zurück.
import { computed, nextTick, ref, watch } from "vue";
import { formVon, generate, type Answer } from "./Schreibfahrplan.ts";
import { fuellen } from "./Zufall.ts";

const props = defineProps<{
  /** Die Schreibformen mit Aufträgen, Karten und Checklisten (Daten). */
  schreibformen: {
    /** @verbatim */
    id: string;
    name: string;
    checkliste: string[];
    auftraege: {
      /** @verbatim */
      id: string;
      anlass: string;
      adressat: string;
      schreibform: string;
      zusatz?: string[];
    }[];
    karten: {
      /** @verbatim */
      id: string;
      text: string;
      stationen: number[];
    }[];
  }[];
  /** Die Schreibformen dieser Übung, durch Komma getrennt. @verbatim */
  auswahl?: string;
  anzahl?: number;
  texte: {
    aufgabe: string;
    anlass: string;
    adressat: string;
    schreibform: string;
    stationen: { nr: number; name: string; frage: string }[];
    vorrat: string;
    station: string;
    leer: string;
    gelegt: string;
    zurueck: string;
    falsch: string;
    unbeantwortet: string;
  };
  seed: number;
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const form = computed(() => formVon(props, task.value.form));
const auftrag = computed(() => form.value?.auftraege.find((a) => a.id === task.value.auftrag));
const text = (id: string) => form.value?.karten.find((k) => k.id === id)?.text ?? id;

const gelegt = ref<Record<string, number>>({});
const gewaehlt = ref<string | undefined>(undefined);
const meldung = ref("");
const wurzel = ref<HTMLElement | null>(null);

const frei = computed(() => task.value.karten.filter((id) => gelegt.value[id] === undefined));
const an = (nr: number) => task.value.karten.filter((id) => gelegt.value[id] === nr);
const stationName = (nr: number) => props.texte.stationen.find((s) => s.nr === nr)?.name ?? String(nr);

// Eine neue Aufgabe (anderer seed) beginnt leer. Die Eingabe hängt nur am seed, nie an einem neu berechneten task:
// So bleibt die Antwort nach „Prüfen“ stehen.
watch(
  () => props.seed,
  () => {
    gelegt.value = {};
    gewaehlt.value = undefined;
    meldung.value = "";
  },
);

watch(
  () => props.checked,
  (geprueft) => {
    if (geprueft) meldung.value = "";
  },
);

function melden(): void {
  const alle = task.value.karten.every((id) => gelegt.value[id] !== undefined);
  emit("answer", alle ? { ...gelegt.value } : undefined);
}

function fokus(selektor: string): void {
  void nextTick(() => wurzel.value?.querySelector<HTMLElement>(selektor)?.focus());
}

function ablegen(nr: number): void {
  const id = gewaehlt.value;
  if (id === undefined) return;
  gelegt.value = { ...gelegt.value, [id]: nr };
  gewaehlt.value = undefined;
  meldung.value = fuellen(props.texte.gelegt, { karte: text(id), ziel: `${nr} ${stationName(nr)}` });
  melden();
  fokus(".fahrplan-vorrat button, .fahrplan-gelegt");
}

function zuruecklegen(id: string): void {
  const rest = { ...gelegt.value };
  delete rest[id];
  gelegt.value = rest;
  meldung.value = fuellen(props.texte.zurueck, { karte: text(id) });
  melden();
  fokus(`[data-karte="${CSS.escape(id)}"]`);
}

function taste(e: KeyboardEvent): void {
  if (e.key === "Escape") gewaehlt.value = undefined;
  const nr = Number(e.key);
  if (gewaehlt.value !== undefined && nr >= 1 && nr <= 4) {
    e.preventDefault();
    ablegen(nr);
  }
}
</script>

<template>
  <div ref="wurzel" class="fahrplan" @keydown="taste">
    <p>{{ texte.aufgabe }}</p>
    <dl class="fahrplan-auftrag">
      <dt>{{ texte.anlass }}</dt>
      <dd>{{ auftrag?.anlass }}</dd>
      <dt>{{ texte.adressat }}</dt>
      <dd>{{ auftrag?.adressat }}</dd>
      <dt>{{ texte.schreibform }}</dt>
      <dd>{{ auftrag?.schreibform }}</dd>
    </dl>
    <ol class="fahrplan-linie">
      <li v-for="s in texte.stationen" :key="s.nr" class="fahrplan-halt">
        <button type="button" class="fahrplan-ziel" :disabled="gewaehlt === undefined" @click="ablegen(s.nr)">
          <span class="fahrplan-nummer" aria-hidden="true">{{ s.nr }}</span>
          <span class="fahrplan-name">{{ s.name }}</span>
          <span class="fahrplan-frage">{{ s.frage }}</span>
          <span v-if="auftrag?.zusatz?.[s.nr - 1]" class="fahrplan-zusatz">{{ auftrag.zusatz[s.nr - 1] }}</span>
          <span v-if="an(s.nr).length === 0" class="fahrplan-leer">{{ texte.leer }}</span>
          <span class="fahrplan-unsichtbar">{{
            fuellen(texte.station, { nr: s.nr, name: s.name, n: an(s.nr).length })
          }}</span>
        </button>
        <ul v-if="an(s.nr).length > 0">
          <li v-for="id in an(s.nr)" :key="id">
            <button type="button" class="fahrplan-karte fahrplan-gelegt" @click="zuruecklegen(id)">
              <strong>{{ s.nr }}</strong> {{ text(id) }}
            </button>
          </li>
        </ul>
      </li>
    </ol>
    <div class="fahrplan-vorrat" role="group" :aria-label="texte.vorrat">
      <p class="fahrplan-label">{{ texte.vorrat }}</p>
      <ul>
        <li v-for="id in frei" :key="id">
          <button
            type="button"
            class="fahrplan-karte"
            :data-karte="id"
            :aria-pressed="gewaehlt === id"
            @click="gewaehlt = gewaehlt === id ? undefined : id"
          >
            {{ text(id) }}
          </button>
        </li>
      </ul>
    </div>
    <p class="fahrplan-meldung" aria-live="polite">{{ meldung }}</p>
  </div>
</template>

<style scoped>
.fahrplan ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.fahrplan-auftrag {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.25rem 0.75rem;
  margin: 0 0 1rem;
  padding: 0.75rem;
  border: 2px solid var(--page-border);
  border-radius: 0.5rem;
  background: var(--page-surface);
}

.fahrplan-auftrag dt {
  font-weight: 700;
}

.fahrplan-auftrag dd {
  margin: 0;
  overflow-wrap: anywhere;
  hyphens: auto;
}

.fahrplan-label {
  font-weight: 700;
  margin: 0 0 0.5rem;
}

.fahrplan-vorrat {
  margin: 1rem 0;
  min-height: 2.75rem;
}

.fahrplan-karte,
.fahrplan-ziel {
  min-height: 2.75rem;
  padding: 0.4rem 0.75rem;
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-surface);
  color: var(--page-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.fahrplan-karte[aria-pressed="true"] {
  background: var(--page-accent);
  color: var(--page-on-accent);
  border-color: var(--page-accent);
  outline: 3px solid var(--page-accent);
  outline-offset: 2px;
}

.fahrplan-linie {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.75rem;
}

@media (min-width: 30rem) {
  .fahrplan-linie {
    grid-template-columns: repeat(4, 1fr);
  }
}

.fahrplan-halt {
  display: grid;
  gap: 0.4rem;
  align-content: start;
}

.fahrplan-ziel {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-style: dashed;
}

.fahrplan-ziel:disabled {
  cursor: default;
}

.fahrplan-nummer {
  display: inline-grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border: 2px solid var(--page-border);
  border-radius: 50%;
  font-weight: 700;
}

.fahrplan-name {
  font-weight: 700;
}

.fahrplan-zusatz {
  border-top: 1px solid var(--page-border);
  padding-top: 0.25rem;
}

.fahrplan-frage,
.fahrplan-leer {
  color: var(--page-muted);
}

/* nur für Screenreader: die Zahl der Karten an der Station */
.fahrplan-unsichtbar {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.fahrplan-meldung {
  min-height: 1.5rem;
  color: var(--page-muted);
}
</style>
