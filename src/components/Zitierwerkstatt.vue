<script setup lang="ts">
// Zitierwerkstatt: eigene Komponente dieser App, siehe Zitierwerkstatt.ts. Der Text steht mit Zeilennummern da (Zahl
// alle 5 Zeilen). Darunter die Antwort: eine Stelle wählen, ein Zitat schreiben oder ein Zitat beurteilen. „Prüfen“
// zeichnet der Explainer.
import { computed, nextTick, ref, watch } from "vue";
import {
  auftrag,
  generate,
  fehlerarten,
  halb,
  meldung,
  ohnePunkt,
  stelleVon,
  zeilen,
  type Answer,
} from "./Zitierwerkstatt.ts";

const props = defineProps<{
  /** Der Text, eine Zeile je Zeile der Ausgabe, Leerzeile zwischen Absätzen. */
  text: string;
  aufgaben: {
    /** @verbatim */
    id: string;
    zitat: string;
    aussage: string;
    kern: string;
    /** @verbatim */
    aehnlich?: string;
    /** @verbatim */
    art?: "auslassen" | "ergaenzen" | "innen";
    woran?: string;
    einsatz?: string;
    alt?: string;
    neu?: string;
    stumm?: string;
  }[];
  /** @verbatim */
  modus: "waehlen" | "einbauen" | "anpassen" | "pruefen";
  /** @verbatim */
  auswahl?: string;
  /** Quelle und Lizenz, eine Zeile unter dem Text. */
  credit: string;
  texte: {
    /** @verbatim */
    id: string;
    text: string;
  }[];
  seed: number;
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const absaetze = computed(() => {
  const gruppen: ReturnType<typeof zeilen>[] = [];
  for (const z of zeilen(props.text)) {
    const letzte = gruppen.at(-1);
    if (letzte?.[0]?.absatz === z.absatz) letzte.push(z);
    else gruppen.push([z]);
  }
  return gruppen;
});

const wahl = ref("");
const geschrieben = ref("");
const feld = ref<HTMLTextAreaElement | null>(null);
watch(
  () => props.seed,
  () => {
    wahl.value = "";
    geschrieben.value = "";
  },
);

function waehlen(v: string): void {
  wahl.value = v;
  emit("answer", v);
}
function schreiben(v: string): void {
  geschrieben.value = v;
  emit("answer", v.trim() === "" ? undefined : v);
}
// Die Sonderzeichen fehlen auf vielen Tastaturen.
function einfuegen(z: string): void {
  const f = feld.value;
  const a = f?.selectionStart ?? geschrieben.value.length;
  const b = f?.selectionEnd ?? a;
  schreiben(geschrieben.value.slice(0, a) + z + geschrieben.value.slice(b));
  f?.focus();
  void nextTick(() => f?.setSelectionRange(a + z.length, a + z.length));
}
const t = (id: string) => meldung(props.texte, id);
// Auslassung, Klammern und halbe Zeichen erst, wenn angepasst wird.
const zeichen = computed(() =>
  t("sonderzeichen")
    .split(" ")
    .filter((z) => props.modus === "anpassen" || "„“–".includes(z)),
);
</script>

<template>
  <div class="zw">
    <p class="zw-auftrag">{{ auftrag(task, props) }}</p>
    <div class="zw-text" role="group" tabindex="0" :aria-label="t('textname')">
      <div v-for="(gruppe, i) in absaetze" :key="i" class="zw-absatz">
        <p v-for="z in gruppe" :key="z.nr" class="zw-zeile">
          <span class="zw-nr" :class="{ 'zw-still': z.nr % 5 !== 0 }">
            <span class="zw-sr">{{ t("zeilenname") }} {{ z.nr }}: </span><span aria-hidden="true">{{ z.nr }}</span>
          </span>
          <span class="zw-wortlaut">{{ z.text }}</span>
        </p>
      </div>
    </div>
    <p class="zw-credit">{{ t("scrollen") }} {{ credit }}</p>

    <div v-if="modus === 'waehlen'" class="zw-angebote" role="radiogroup" :aria-label="auftrag(task, props)">
      <label v-for="id in task.angebote" :key="id" class="zw-angebot">
        <input type="radio" :name="`zw-${seed}`" :checked="wahl === id" @change="waehlen(id)" />
        <span>„{{ halb(ohnePunkt(stelleVon(props, id).zitat)) }}“</span>
      </label>
    </div>

    <template v-else-if="modus === 'pruefen'">
      <p class="zw-fassung">{{ task.fassung }}</p>
      <div class="zw-angebote" role="radiogroup" :aria-label="t('pruefen')">
        <label v-for="u in fehlerarten" :key="u" class="zw-angebot">
          <input type="radio" :name="`zw-${seed}`" :checked="wahl === u" @change="waehlen(u)" />
          <span>{{ t(u) }}</span>
        </label>
      </div>
    </template>

    <template v-else>
      <label class="zw-feld">
        <span>{{ t("eingabe") }}</span>
        <textarea
          ref="feld"
          rows="3"
          :value="geschrieben"
          autocomplete="off"
          spellcheck="false"
          @input="schreiben(($event.target as HTMLTextAreaElement).value)"
        ></textarea>
      </label>
      <div class="zw-zeichen">
        <button v-for="z in zeichen" :key="z" type="button" class="zw-knopf" @click="einfuegen(z)">{{ z }}</button>
      </div>
      <p class="zw-credit">{{ t("hilfe") }}</p>
    </template>
  </div>
</template>

<style scoped>
.zw-auftrag {
  font-weight: 700;
}

.zw-text {
  max-height: 22rem;
  overflow-y: auto;
  padding: 0.5rem;
  font-size: 0.95rem;
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
}

.zw-absatz {
  margin: 0 0 0.75rem;
}

.zw-zeile {
  display: grid;
  grid-template-columns: 1.8rem 1fr;
  gap: 0.5rem;
  margin: 0;
}

.zw-nr {
  color: var(--page-muted);
  text-align: right;
}

.zw-still [aria-hidden] {
  visibility: hidden;
}

.zw-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* Eine umbrochene Zeile ist eingerückt und behält ihre Nummer, wie in K-16. */
.zw-wortlaut {
  padding-left: 1.2rem;
  text-indent: -1.2rem;
}

.zw-credit {
  color: var(--page-muted);
  font-size: 0.9rem;
}

.zw-fassung {
  padding: 0.6rem;
  border-left: 4px solid var(--page-accent);
  background: var(--page-surface);
}

.zw-angebote {
  display: grid;
  gap: 0.4rem;
}

.zw-angebot {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  min-height: 2.75rem;
}

.zw-feld {
  display: grid;
  gap: 0.3rem;
}

.zw-feld textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 0.5rem;
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-background);
  color: var(--page-text);
  font: inherit;
}

.zw-zeichen {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.zw-knopf {
  min-width: 2.75rem;
  min-height: 2.75rem;
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-surface);
  color: var(--page-text);
  font: inherit;
  cursor: pointer;
}
</style>
