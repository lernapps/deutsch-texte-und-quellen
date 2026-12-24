<!-- K-02 Wachsende Checkliste, Anzeige der Liste. Kopie aus lernapps/deutsch-vortragen-und-szenen-spielen (work, 177e8c9). Zuerst gebaut in lernapps/deutsch-satzzeichen
(src/components/ChecklisteAnzeige.vue, Stand main e0094af). Eine Anzeige ist eine eigene Komponente ohne Antwort
(docs/konzepte/README.md). Ergänzt für E09: optional textFremd je Frage und die Prop fremd (Fragen über den Vortrag
eines anderen Kindes). -->
<script setup lang="ts">
defineProps<{
  /** Die Fragen der Liste (src/data/checkfragen.yaml). */
  fragen: { id: string; nr: number; text: string; textFremd?: string; kapitel: number; hinweis: string }[];
  /** Die Fragen gelten dem Vortrag eines anderen (textFremd statt text). */
  fremd?: boolean;
  /** Die Liste gilt bis zu diesem Kapitel; die Fragen des Kapitels sind „neu“. */
  bisKapitel: number;
  /** Die Texte der App für Kinder (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
}>();
</script>

<template>
  <ol class="cl-liste" :aria-label="texte.find((x) => x.id === 'chk.liste')?.text">
    <template v-for="f in fragen" :key="f.id">
      <li v-if="f.kapitel <= bisKapitel" class="cl-frage" :class="{ 'cl-neu': f.kapitel === bisKapitel }" :value="f.nr">
        <span v-if="f.kapitel === bisKapitel" class="cl-etikett">{{
          texte.find((x) => x.id === "chk.neu")?.text
        }}</span>
        {{ (fremd && f.textFremd) || f.text }}
        <details>
          <summary>{{ texte.find((x) => x.id === "chk.hinweis")?.text }}</summary>
          <p>{{ f.hinweis }}</p>
        </details>
      </li>
    </template>
  </ol>
</template>

<style scoped>
.cl-liste {
  padding-left: 1.5rem;
}
.cl-frage {
  margin: 0.5rem 0;
  padding: 0.3rem 0.5rem;
  border-left: 3px solid var(--page-border);
}
.cl-neu {
  border: 3px solid var(--page-accent);
  border-radius: 0.3rem;
}
.cl-etikett {
  display: inline-block;
  margin-right: 0.4rem;
  padding: 0 0.4rem;
  font-weight: 700;
  color: var(--page-on-accent);
  background: var(--page-accent);
  border-radius: 0.3rem;
}
</style>
