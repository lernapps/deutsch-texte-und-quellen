<script setup lang="ts">
// Feed mit offener Regel, siehe FeedSimulator.ts. Nach „Prüfen“ stehen die Gewichte und die nächsten zehn Beiträge da.
import { computed, ref, useId, watch } from "vue";
import { generate, gewichte, reaktionen, START, verteile, type Answer, type Reaktion } from "./FeedSimulator.ts";

const props = defineProps<{
  themen: {
    /** @verbatim */
    id: string;
    name: string;
  }[];
  beitraege: {
    /** @verbatim */
    id: string;
    /** @verbatim */
    thema: string;
    titel: string;
  }[];
  profile: {
    /** @verbatim */
    id: string;
    name: string;
    beschreibung: string;
    /** @verbatim */
    tiere: "like" | "ansehen" | "ueberspringen";
    /** @verbatim */
    sport: "like" | "ansehen" | "ueberspringen";
    /** @verbatim */
    kochen: "like" | "ansehen" | "ueberspringen";
    /** @verbatim */
    musik: "like" | "ansehen" | "ueberspringen";
  }[];
  texte: {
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
    falschReaktion: string;
    falschVorhersage: string;
    hinweisEcht: string;
  };
  seed: number;
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const id = useId();
const task = computed(() => generate(props.seed, props));
const profil = computed(() => props.profile.find((p) => p.id === task.value.profil)!);
const posts = computed(() => task.value.posts.map((p) => props.beitraege.find((b) => b.id === p)!));
const themaName = (t: string) => props.themen.find((x) => x.id === t)?.name ?? t;

const gewaehlt = ref<Record<string, Reaktion>>({});
const vorhersage = ref("");
watch(
  () => props.seed,
  () => {
    gewaehlt.value = {};
    vorhersage.value = "";
  },
);

function melde(): void {
  const voll = task.value.posts.every((p) => gewaehlt.value[p]) && vorhersage.value !== "";
  emit("answer", voll ? { reaktion: { ...gewaehlt.value }, vorhersage: vorhersage.value } : undefined);
}
function reagiere(p: string, r: Reaktion): void {
  gewaehlt.value = { ...gewaehlt.value, [p]: r };
  melde();
}
function sage(t: string): void {
  vorhersage.value = t;
  melde();
}
// Gezeigt wird die Rechnung zu den eigenen Reaktionen.
const meine = computed(() => gewichte(task.value.themen, posts.value, gewaehlt.value));
const naechste = computed(() => verteile(meine.value));
</script>

<template>
  <div class="feed">
    <p class="feed-auftrag">
      <strong>{{ texte.auftrag }}</strong> {{ profil.beschreibung }}
    </p>
    <p class="feed-regel">{{ texte.regel }}</p>

    <fieldset v-for="p in posts" :key="`${seed}-${p.id}`" class="feed-post">
      <legend>{{ themaName(p.thema) }}</legend>
      <p>{{ p.titel }}</p>
      <div class="feed-knoepfe">
        <label v-for="r in reaktionen" :key="r" class="feed-knopf" :class="{ 'feed-an': gewaehlt[p.id] === r }">
          <input type="radio" :name="`${id}-${p.id}`" :checked="gewaehlt[p.id] === r" @change="reagiere(p.id, r)" />
          {{ texte[r] }}
        </label>
      </div>
    </fieldset>

    <fieldset class="feed-post">
      <legend>{{ texte.vorhersage }}</legend>
      <div class="feed-knoepfe">
        <label v-for="t in themen" :key="t.id" class="feed-knopf" :class="{ 'feed-an': vorhersage === t.id }">
          <input type="radio" :name="`${id}-vorhersage`" :checked="vorhersage === t.id" @change="sage(t.id)" />
          {{ t.name }}
        </label>
      </div>
    </fieldset>

    <div v-if="checked" class="feed-rechnung">
      <p>
        <strong>{{ texte.danach }}</strong>
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">{{ texte.thema }}</th>
            <th scope="col">{{ texte.vorher }}</th>
            <th scope="col">{{ texte.nachher }}</th>
            <th scope="col">{{ texte.anteil }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in themen" :key="t.id">
            <th scope="row">{{ t.name }}</th>
            <td>{{ START }}</td>
            <td>{{ meine[t.id] }}</td>
            <td>
              {{ naechste[t.id] }}
              <span
                class="feed-balken"
                aria-hidden="true"
                :style="{ width: `${(naechste[t.id] ?? 0) * 0.5}rem` }"
              ></span>
            </td>
          </tr>
        </tbody>
      </table>
      <p class="feed-echt">{{ texte.hinweisEcht }}</p>
    </div>
  </div>
</template>

<style scoped>
.feed-regel {
  padding: 0.5rem 0.75rem;
  border-left: 4px solid var(--page-accent);
  background: var(--page-surface);
}
.feed-post {
  margin: 0.75rem 0;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
  min-width: 0;
}
.feed-post legend {
  font-weight: 700;
}
.feed-knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.feed-knopf {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  min-height: 2.75rem;
  padding: 0 0.6rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-surface);
  cursor: pointer;
}
.feed-an {
  border: 3px solid var(--page-accent);
  font-weight: 700;
}
.feed-knopf:focus-within {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.feed-rechnung table {
  border-collapse: collapse;
  max-width: 100%;
}
.feed-rechnung th,
.feed-rechnung td {
  padding: 0.25rem 0.4rem;
  border: 1px solid var(--page-border);
  text-align: left;
}
.feed-balken {
  display: inline-block;
  height: 0.8rem;
  margin-left: 0.3rem;
  background: var(--page-accent);
  vertical-align: middle;
}
.feed-echt {
  color: var(--page-muted);
  font-size: 0.9rem;
}
</style>
