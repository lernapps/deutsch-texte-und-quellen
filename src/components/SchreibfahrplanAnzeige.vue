<!-- Kopie in lernapps/deutsch-schule-und-beruf (E27) aus lernapps/deutsch-sachlich-schreiben (E20, work, Commit b65d70c): src/components/SchreibfahrplanAnzeige.vue. -->
<!-- Kopie in lernapps/deutsch-sachlich-schreiben (E20) aus deutsch-vortragen-und-szenen-spielen (work, Commit 177e8c9), Code unverändert: src/components/SchreibfahrplanAnzeige.vue. -->
<script setup lang="ts">
// Herkunft: lernapps/deutsch-maerchen-fabeln-sagen (Commit 5ca4f5c), src/components/SchreibfahrplanAnzeige.vue. Zuerst gebaut nach K-01
// Schreibfahrplan (docs/konzepte/K-01-schreibfahrplan.md), Modus anzeigen als eigene Komponente: Auftrag, Linie mit
// vier Haltestellen, die aktive Station mit Rahmen und „Du bist hier“, an Station 2 ein Hinweis auf das Plan-Werkzeug,
// an Station 4 die Checkliste. Keine Antwort, kein „Prüfen“.
// Erweitert für E09 (lernapps/apps#1484): `zusatz`, je Station eine Zeile, was sie beim jeweiligen Auftrag heißt.
import { computed } from "vue";
import { anzeigeHalte } from "./SchreibfahrplanAnzeige.ts";

const props = defineProps<{
  auftrag: { anlass: string; adressat: string; schreibform: string };
  texte: {
    anlass: string;
    adressat: string;
    schreibform: string;
    duBistHier: string;
    stationen: { nr: number; name: string; frage: string }[];
  };
  /** Die aktive Station, 1 bis 4; ohne: keine. */
  station?: number;
  /** Der Hinweis an Station 2 auf das Plan-Werkzeug, z. B. „Dein Plan: der Steckbrief unten“. */
  planHinweis?: string;
  /** Je Station (1 bis 4, in dieser Reihenfolge) eine Zeile zum Auftrag, unter dem festen Namen. */
  zusatz?: string[];
  /** Die Checkliste der Schreibform, an Station 4. */
  checkliste?: string[];
}>();

const halte = computed(() => anzeigeHalte(props.texte.stationen, props.station));
</script>

<template>
  <div class="fahrplan-anzeige">
    <dl class="fahrplan-anzeige-auftrag">
      <dt>{{ texte.anlass }}</dt>
      <dd>{{ auftrag.anlass }}</dd>
      <dt>{{ texte.adressat }}</dt>
      <dd>{{ auftrag.adressat }}</dd>
      <dt>{{ texte.schreibform }}</dt>
      <dd>{{ auftrag.schreibform }}</dd>
    </dl>
    <ol class="fahrplan-anzeige-linie">
      <li
        v-for="s in halte"
        :key="s.nr"
        :class="{ 'fahrplan-anzeige-aktiv': s.aktiv }"
        :aria-current="s.aktiv ? 'step' : undefined"
      >
        <span class="fahrplan-anzeige-nummer" aria-hidden="true">{{ s.nr }}</span>
        <span v-if="s.aktiv" class="fahrplan-anzeige-hier">{{ texte.duBistHier }}</span>
        <strong>{{ s.name }}</strong>
        <span>{{ s.frage }}</span>
        <span v-if="zusatz?.[s.nr - 1]" class="fahrplan-anzeige-zusatz">{{ zusatz[s.nr - 1] }}</span>
        <span v-if="s.nr === 2 && planHinweis" class="fahrplan-anzeige-hinweis">{{ planHinweis }}</span>
        <ol v-if="s.nr === 4 && checkliste && checkliste.length > 0" class="fahrplan-anzeige-liste">
          <li v-for="(frage, i) in checkliste" :key="i">{{ frage }}</li>
        </ol>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.fahrplan-anzeige-auftrag {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.25rem 0.75rem;
  margin: 0 0 1rem;
  padding: 0.75rem;
  border: 2px solid var(--page-border);
  border-radius: 0.5rem;
  background: var(--page-surface);
}

.fahrplan-anzeige-auftrag dt {
  font-weight: 700;
}

.fahrplan-anzeige-auftrag dd {
  margin: 0;
}

.fahrplan-anzeige-linie {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.75rem;
}

@media (min-width: 30rem) {
  .fahrplan-anzeige-linie {
    grid-template-columns: repeat(4, 1fr);
  }
}

.fahrplan-anzeige-linie > li {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.75rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  background: var(--page-surface);
  color: var(--page-text);
}

/* die aktive Station: dicker Rahmen und das Wort „Du bist hier“, nicht nur Farbe */
.fahrplan-anzeige-linie > li.fahrplan-anzeige-aktiv {
  border-width: 4px;
}

.fahrplan-anzeige-nummer {
  display: inline-grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border: 2px solid var(--page-border);
  border-radius: 50%;
  font-weight: 700;
}

.fahrplan-anzeige-hier {
  font-weight: 700;
}

.fahrplan-anzeige-zusatz {
  border-top: 1px solid var(--page-border);
  padding-top: 0.25rem;
}

.fahrplan-anzeige-hinweis {
  font-style: italic;
}

.fahrplan-anzeige-liste {
  margin: 0.25rem 0 0;
  padding-left: 1.25rem;
}
</style>
