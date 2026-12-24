<!-- Kopie in lernapps/deutsch-sachlich-schreiben (E20) aus deutsch-schreiben-planen-beschreiben (work, Commit 006c1c7), Code unverändert: src/components/Ordnen.vue. -->
<script setup lang="ts">
// Sätze ordnen (E10). Jeder Satz hat „nach oben“ und „nach unten“; die Stellen sind nummeriert. Erst nach dem ersten
// Verschieben gibt es eine Antwort.
import { computed, ref, useId, watch } from "vue";
import { generate, rundeVon, type Answer } from "./Ordnen.ts";

const props = defineProps<{
  runden: {
    /** @verbatim */
    id: string;
    auftrag: string;
    saetze: {
      /** @verbatim */
      id: string;
      text: string;
      platz: number;
      hinweis: string;
    }[];
  }[];
  /** @verbatim */
  auswahl?: string;
  texte: { frage: string; hoch: string; runter: string; falsch: string; unbeantwortet: string };
  seed: number;
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const id = useId();
const task = computed(() => generate(props.seed, props));
const runde = computed(() => rundeVon(props, task.value.runde));
const text = (satz: string) => runde.value?.saetze.find((s) => s.id === satz)?.text ?? satz;
const folge = ref<string[]>([...task.value.saetze]);
const stand = ref("");

watch(
  () => props.seed,
  () => {
    folge.value = [...task.value.saetze];
    stand.value = "";
    emit("answer", undefined);
  },
);

function schiebe(von: number, um: number): void {
  const nach = von + um;
  if (nach < 0 || nach >= folge.value.length) return;
  const neu = [...folge.value];
  const [satz] = neu.splice(von, 1) as [string];
  neu.splice(nach, 0, satz);
  folge.value = neu;
  stand.value = `${nach + 1}: ${text(satz)}`;
  emit("answer", [...neu]);
}
</script>

<template>
  <div class="ordnen">
    <p class="or-auftrag">{{ runde?.auftrag }}</p>
    <p :id="id">{{ texte.frage }}</p>
    <ol class="or-liste" :aria-labelledby="id">
      <li v-for="(satz, i) in folge" :key="satz" class="or-satz">
        <span class="or-text">{{ text(satz) }}</span>
        <span class="or-knoepfe">
          <button
            type="button"
            :disabled="i === 0"
            :aria-label="`${texte.hoch}: ${text(satz)}`"
            @click="schiebe(i, -1)"
          >
            ↑
          </button>
          <button
            type="button"
            :disabled="i === folge.length - 1"
            :aria-label="`${texte.runter}: ${text(satz)}`"
            @click="schiebe(i, 1)"
          >
            ↓
          </button>
        </span>
      </li>
    </ol>
    <p class="or-stand" role="status">{{ stand }}</p>
  </div>
</template>

<style scoped>
.or-auftrag {
  font-weight: 700;
}
.or-liste {
  padding-left: 1.5rem;
}
.or-satz {
  margin: 0.5rem 0;
}
.or-text {
  display: block;
  margin-bottom: 0.3rem;
}
.or-knoepfe {
  display: flex;
  gap: 0.5rem;
}
.or-knoepfe button {
  min-width: 2.75rem;
  min-height: 2.75rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-surface);
  color: var(--page-text);
  font: inherit;
  cursor: pointer;
}
.or-knoepfe button:disabled {
  opacity: 0.35;
  cursor: default;
}
.or-knoepfe button:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.or-stand {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
