<!-- Zuerst gebaut in lernapps/deutsch-sachlich-schreiben (E20, lernapps/apps#1495). -->
<script setup lang="ts">
// Werkkarte oben. „bauen“: fünf Lücken als Auswahlfelder, darunter der entstehende Satz. „pruefen“: ein Satz und sechs
// Befunde. Nichts ist vorgewählt.
import { computed, ref, useId, watch } from "vue";
import { befunde, generate, luecken, satz, werkVon, type Answer, type Befund } from "./Basissatz.ts";

const props = defineProps<{
  werke: {
    /** @verbatim */
    id: string;
    textsorte: string;
    imSatz: string;
    titel: string;
    autor: string;
    jahr: string;
    kurz: string;
    thema: string;
    details: string[];
    falsch: string;
  }[];
  modus: "bauen" | "pruefen";
  texte: {
    auftragBauen: string;
    auftragPruefen: string;
    werkkarte: string;
    textsorte: string;
    titel: string;
    autor: string;
    jahr: string;
    thema: string;
    kurz: string;
    satz: string;
    waehlen: string;
    satzIn: string;
    von: string;
    ausDemJahr: string;
    gehtEs: string;
    satzPruefen: string;
    befundTextsorte: string;
    befundTitel: string;
    befundAutor: string;
    befundJahr: string;
    befundHandlung: string;
    befundNichts: string;
    unbeantwortet: string;
    falschAngabe: string;
    falschDetail: string;
    falschThema: string;
    falschBefund: string;
    falschDa: string;
  };
  seed: number;
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const name = useId();
const task = computed(() => generate(props.seed, props));
const werk = computed(() => werkVon(props, task.value.werk));
const gewaehlt = ref<Record<string, string>>({});
const befund = ref("");

watch(
  () => props.seed,
  () => {
    gewaehlt.value = {};
    befund.value = "";
    emit("answer", undefined);
  },
);

function setze(l: string, wert: string): void {
  gewaehlt.value = { ...gewaehlt.value, [l]: wert };
  emit("answer", luecken.every((x) => gewaehlt.value[x]) ? { ...gewaehlt.value } : undefined);
}
function urteile(b: string): void {
  befund.value = b;
  emit("answer", b);
}
const befundText = (b: Befund) =>
  ({
    textsorte: props.texte.befundTextsorte,
    titel: props.texte.befundTitel,
    autor: props.texte.befundAutor,
    jahr: props.texte.befundJahr,
    handlung: props.texte.befundHandlung,
    nichts: props.texte.befundNichts,
  })[b];

/** Der Satz mit dem, was schon gewählt ist; offene Lücken als Strich. */
const entsteht = computed(() => {
  const g = gewaehlt.value;
  const l = (x: string) => g[x] || "___";
  return satz(
    { ...werk.value, imSatz: l("textsorte"), titel: l("titel"), autor: l("autor"), jahr: l("jahr") },
    props.texte,
    undefined,
    l("thema"),
  );
});
</script>

<template>
  <div class="bs">
    <p class="bs-auftrag">{{ task.modus === "bauen" ? texte.auftragBauen : texte.auftragPruefen }}</p>
    <div class="bs-karte">
      <p>
        <strong>{{ texte.werkkarte }}</strong>
      </p>
      <dl>
        <dt>{{ texte.textsorte }}</dt>
        <dd>{{ werk.textsorte }}</dd>
        <dt>{{ texte.titel }}</dt>
        <dd>{{ werk.titel }}</dd>
        <dt>{{ texte.autor }}</dt>
        <dd>{{ werk.autor }}</dd>
        <dt>{{ texte.jahr }}</dt>
        <dd>{{ werk.jahr }}</dd>
      </dl>
      <p>
        <strong>{{ texte.kurz }}:</strong> {{ werk.kurz }}
      </p>
    </div>

    <template v-if="task.modus === 'bauen'">
      <div class="bs-luecken">
        <label v-for="l in luecken" :key="l" class="bs-luecke">
          <span>{{ texte[l] }}</span>
          <select :value="gewaehlt[l] ?? ''" @change="setze(l, ($event.target as HTMLSelectElement).value)">
            <option value="">{{ texte.waehlen }}</option>
            <option v-for="o in task.optionen[l]" :key="o" :value="o">{{ o }}</option>
          </select>
        </label>
      </div>
      <p class="bs-satz" role="status">{{ entsteht }}</p>
    </template>

    <template v-else>
      <p class="bs-satz">{{ task.satz }}</p>
      <fieldset class="bs-befunde">
        <legend>{{ texte.satzPruefen }}</legend>
        <label v-for="b in befunde" :key="b" class="bs-knopf" :class="{ 'bs-gewaehlt': befund === b }">
          <input type="radio" :name="name" :checked="befund === b" @change="urteile(b)" />
          {{ befundText(b) }}
        </label>
      </fieldset>
    </template>
  </div>
</template>

<style scoped>
.bs-auftrag {
  font-weight: 700;
}
.bs-karte {
  padding: 0 0.75rem;
  border: 2px solid var(--page-border);
  border-radius: 0.5rem;
  background: var(--page-surface);
}
.bs-karte dl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.2rem 0.75rem;
  margin: 0;
}
.bs-karte dt {
  color: var(--page-muted);
}
.bs-karte dd {
  margin: 0;
  min-width: 0;
}
.bs-luecke {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin: 0.75rem 0;
}
.bs-luecke select {
  min-height: 2.75rem;
  max-width: 100%;
}
.bs-satz {
  padding: 0.5rem 0.75rem;
  border-left: 4px solid var(--page-accent);
}
.bs-befunde {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border: 0;
  padding: 0;
  min-width: 0;
}
.bs-knopf {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-surface);
  cursor: pointer;
}
.bs-gewaehlt {
  border: 3px solid var(--page-accent);
  font-weight: 700;
}
.bs-knopf:focus-within {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
</style>
