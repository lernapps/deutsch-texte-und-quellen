<!-- K-11 Quellen-Check. Zuerst gebaut in lernapps/deutsch-medien-entdecken (E13, lernapps/apps#1488) nach
docs/konzepte/K-11-quellencheck.md im Branch konzepte/deutsch von lernapps/app-templates. Kopien nennen diese Herkunft.
Modi pruefen und vergleichen. Kopie aus main (0c8b3b9), für E24
erweitert: Stellen mit Unterseite, eigene Belege-Werte je Quellentyp. Kopie aus deutsch-recherche-referat-lesen (work,
1f14d04), erweitert für lernapps/deutsch-texte-und-quellen (#1503): Modus `quellenangabe`. Die Checkliste (K-02) zeigt ChecklisteAnzeige. -->
<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";
import ChecklisteAnzeige from "./ChecklisteAnzeige.vue";
import QuelleAnzeige from "./QuelleAnzeige.vue";
import { stellenVon } from "./Angabenbau.ts";
import { generate, type Answer } from "./QuellenCheck.ts";
import { WERTE, text, type FrageId, type Quelle, type Rolle } from "./Quellenbaukasten.ts";

const props = defineProps<{
  themen?: {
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
    fachName2: string;
    ohneName2: string;
    messung?: string;
    erfahrung?: string;
  }[];
  quellentypen?: {
    /** @verbatim */
    id: string;
    name: string;
    adresse: boolean;
    datumWort: string;
    impressumWort: string;
    anschrift?: string;
    belegLeer?: string;
    datumWerte?: { neu: string; alt: string; kein: string };
    vageText?: string;
    randText?: string;
    autorLeer: string;
    fussLeer: string;
    fussFest?: string;
    stellen: {
      /** @verbatim */
      rolle: string;
      name: string;
      /** @verbatim */
      seite?: string;
    }[];
    belegeAls?: {
      /** @verbatim */
      genannt: string;
      /** @verbatim */
      vage: string;
    };
  }[];
  meldungen?: {
    /** @verbatim */
    id: string;
    text: string;
  }[];
  checkfragen?: { id: string; nr: number; text: string; textFremd?: string; kapitel: number; hinweis: string }[];
  /** Die Checkliste gilt bis zu dieser Frage (K-02). */
  bisKapitel?: number;
  /** @verbatim */
  aktiv?: string;
  /** @verbatim */
  typen?: string;
  /** @verbatim */
  auswahl?: string;
  urteil?: boolean;
  knapp?: boolean;
  /** @verbatim */
  modus?: "pruefen" | "vergleichen" | "quellenangabe";
  /** Modus quellenangabe: die Quellen. */
  angaben?: {
    /** @verbatim */
    id: string;
    /** @verbatim */
    art: "buch" | "internet";
    urheber: string;
    urheberQuelle: string;
    titel: string;
    ort?: string;
    verlag?: string;
    jahr?: string;
    seite?: string;
    adresse?: string;
    abruf?: string;
  }[];
  angabetexte?: {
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
    falsch: string;
    fremd: string;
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
  };
  /** @verbatim */
  stufe?: "eine" | "mehrere";
  seed: number;
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const id = useId();
const m = (key: string) => text(props.meldungen ?? [], key);
const teile = ref<string[]>([]);
const baustein = (bid: string) => task.value.angabe!.bausteine.find((b) => b.id === bid)!;
function lege(bid: string): void {
  teile.value = teile.value.includes(bid) ? teile.value.filter((x) => x !== bid) : [...teile.value, bid];
  emit("answer", teile.value.length ? { teile: [...teile.value] } : undefined);
}
const task = computed(() => generate(props.seed, props));
const quelle = computed(() => task.value.quellen[0] as Quelle);

const gewaehlt = ref<Partial<Record<FrageId, { wert?: string; stelle?: Rolle }>>>({});
const urteil = ref<"verlaesslich" | "vorsicht" | "nicht">();
const wahl = ref<"A" | "B">();
const zeigt = ref<FrageId>();

watch(
  () => props.seed,
  () => {
    gewaehlt.value = {};
    urteil.value = undefined;
    wahl.value = undefined;
    zeigt.value = undefined;
    teile.value = [];
    emit("answer", undefined);
  },
);

function melde(): void {
  if (task.value.modus === "vergleichen") {
    emit("answer", wahl.value ? { wahl: wahl.value } : undefined);
    return;
  }
  const a: Answer = {};
  for (const f of task.value.aktiv) {
    const g = gewaehlt.value[f];
    if (!g?.wert || !g.stelle) return emit("answer", undefined);
    a[f] = { wert: g.wert, stelle: g.stelle };
  }
  if (task.value.urteilVerlangt) {
    if (!urteil.value) return emit("answer", undefined);
    a.urteil = urteil.value;
  }
  emit("answer", a);
}
function waehle(f: FrageId, wert: string): void {
  gewaehlt.value = { ...gewaehlt.value, [f]: { ...gewaehlt.value[f], wert } };
  melde();
}
function setze(rolle: Rolle): void {
  const f = zeigt.value;
  if (!f) return;
  gewaehlt.value = { ...gewaehlt.value, [f]: { ...gewaehlt.value[f], stelle: rolle } };
  zeigt.value = undefined;
  melde();
}
const stellenName = (rolle: Rolle) => quelle.value.stellen.find((s) => s.rolle === rolle)?.name ?? rolle;
const quellen = computed(() =>
  task.value.modus === "vergleichen"
    ? [
        { q: task.value.quellen[0] as Quelle, name: m("q.quelleA") },
        { q: task.value.quellen[1] as Quelle, name: m("q.quelleB") },
      ]
    : [{ q: quelle.value, name: m("q.quelle") }],
);
</script>

<template>
  <div v-if="task.angabe && angabetexte" class="qc">
    <p>{{ task.angabe.quelle.art === "buch" ? angabetexte.aufgabeBuch : angabetexte.aufgabeInternet }}</p>
    <QuelleAnzeige
      :key="seed"
      :name="angabetexte.quelle"
      :typ="task.angabe.quelle.art === 'buch' ? angabetexte.buch : angabetexte.internet"
      adresse-text=""
      :stellen="stellenVon(task.angabe.quelle, angabetexte)"
      werbung-text=""
      kaufen-text=""
    />
    <p class="qc-ort">
      <strong>{{ angabetexte.deine }}</strong>
    </p>
    <div class="qc-werte qc-reihe" role="group" :aria-label="angabetexte.deine">
      <p v-if="teile.length === 0" class="qc-leer">{{ angabetexte.leer }}</p>
      <button v-for="b in teile" :key="b" type="button" class="qc-wert qc-an" @click="lege(b)">
        {{ baustein(b).text }}
      </button>
    </div>
    <p class="qc-ort">
      <strong>{{ angabetexte.vorrat }}</strong>
    </p>
    <div class="qc-werte" role="group" :aria-label="angabetexte.vorrat">
      <button
        v-for="b in task.angabe.bausteine"
        v-show="!teile.includes(b.id)"
        :key="b.id"
        type="button"
        class="qc-wert"
        @click="lege(b.id)"
      >
        {{ b.text }}
      </button>
    </div>
  </div>
  <div v-else class="qc">
    <p class="qc-suchfrage">
      {{ m("q.suchfrage") }} <strong>{{ quelle.frage }}</strong>
    </p>
    <p>{{ task.modus === "vergleichen" ? m("q.vergleich") : m("q.aufgabe") }}</p>
    <details class="qc-liste">
      <summary>{{ m("chk.liste") }}</summary>
      <ChecklisteAnzeige :fragen="checkfragen ?? []" :bis-kapitel="bisKapitel ?? 4" :texte="meldungen ?? []" />
    </details>

    <QuelleAnzeige
      v-for="(e, n) in quellen"
      :key="`${seed}-${n}`"
      :name="e.name"
      :typ="e.q.typName"
      :adresse="e.q.adresse ?? ''"
      :adresse-text="m('q.adresse')"
      :stellen="e.q.stellen"
      :werbung-text="m('q.werbung')"
      :kaufen-text="m('q.kaufen')"
      :waehlbar="!!zeigt"
      @stelle="setze($event as Rolle)"
    />

    <fieldset v-if="task.modus === 'vergleichen'" class="qc-frage">
      <legend>{{ m("q.vergleichFrage") }}</legend>
      <div class="qc-werte">
        <label v-for="x in ['A', 'B'] as const" :key="x" class="qc-wert" :class="{ 'qc-an': wahl === x }">
          <input type="radio" :name="`${id}-wahl`" :checked="wahl === x" @change="((wahl = x), melde())" />
          {{ m(x === "A" ? "q.quelleA" : "q.quelleB") }}
        </label>
      </div>
    </fieldset>

    <template v-else>
      <p v-if="zeigt" class="qc-hinweis" role="status">{{ m("q.tippen") }}</p>
      <fieldset v-for="f in task.aktiv" :key="`${seed}-${f}`" class="qc-frage">
        <legend>{{ m(`frage.${f}`) }}</legend>
        <div class="qc-werte">
          <label
            v-for="w in f === 'belege' ? quelle.belegeWerte : WERTE[f]"
            :key="w"
            class="qc-wert"
            :class="{ 'qc-an': gewaehlt[f]?.wert === w }"
          >
            <input type="radio" :name="`${id}-${f}`" :checked="gewaehlt[f]?.wert === w" @change="waehle(f, w)" />
            {{ m(`wert.${f}.${w}`) }}
          </label>
        </div>
        <p class="qc-ort">
          {{ m("q.stelle") }}
          <strong>{{ gewaehlt[f]?.stelle ? stellenName(gewaehlt[f]!.stelle!) : m("q.keineStelle") }}</strong>
          <button
            type="button"
            class="qc-knopf"
            :aria-pressed="zeigt === f"
            @click="zeigt = zeigt === f ? undefined : f"
          >
            {{ m("q.zeigen") }}
          </button>
        </p>
      </fieldset>
      <fieldset v-if="task.urteilVerlangt" class="qc-frage">
        <legend>{{ m("q.urteil") }}</legend>
        <div class="qc-werte">
          <label
            v-for="u in ['verlaesslich', 'vorsicht', 'nicht'] as const"
            :key="u"
            class="qc-wert"
            :class="{ 'qc-an': urteil === u }"
          >
            <input type="radio" :name="`${id}-urteil`" :checked="urteil === u" @change="((urteil = u), melde())" />
            {{ m(`urteil.${u}`) }}
          </label>
        </div>
      </fieldset>
    </template>
  </div>
</template>

<style scoped>
.qc-suchfrage {
  margin-bottom: 0.25rem;
}
.qc-liste {
  margin-bottom: 0.75rem;
}
.qc-frage {
  margin: 0.75rem 0;
  padding: 0.5rem 0.75rem;
  border: 0;
  border-left: 4px solid var(--page-border);
  min-width: 0;
}
.qc-frage legend {
  padding: 0;
  font-weight: 700;
}
.qc-werte {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.4rem;
}
.qc-wert,
.qc-knopf {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-surface);
  color: var(--page-text);
  font: inherit;
  cursor: pointer;
}
.qc-an {
  border: 3px solid var(--page-accent);
  font-weight: 700;
}
.qc-wert:focus-within {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.qc-ort {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin: 0.4rem 0 0;
}
.qc-hinweis {
  font-weight: 700;
}
.qc-reihe {
  min-height: 2.75rem;
  padding: 0.3rem;
  border: 1px dashed var(--page-border);
  border-radius: 0.4rem;
}
.qc-leer {
  margin: 0.5rem;
  color: var(--page-muted);
}
.qc-wert {
  overflow-wrap: anywhere;
  text-align: left;
}
</style>
