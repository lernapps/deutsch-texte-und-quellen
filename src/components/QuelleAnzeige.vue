<!-- K-11: die simulierte Quelle mit ihren Stellen. Zuerst gebaut in lernapps/deutsch-medien-entdecken (E13,
lernapps/apps#1488), genutzt von QuellenCheck und Checkliste. Kopie aus main (0c8b3b9); für E24 mit
Unterseiten: Haben die Stellen eine `seite`, wählt ein kleines Menü, welche Seite zu sehen ist. Ist `waehlbar` gesetzt, ist jede Stelle ein Knopf. -->
<script setup lang="ts">
import { computed, ref } from "vue";

const props = defineProps<{
  name: string;
  typ: string;
  adresse?: string;
  adresseText: string;
  stellen: { rolle: string; name: string; text: string; werbung?: boolean; seite?: string }[];
  werbungText: string;
  kaufenText: string;
  waehlbar?: boolean;
}>();
defineEmits<{ stelle: [string] }>();
const seiten = computed(() => [...new Set(props.stellen.flatMap((s) => (s.seite ? [s.seite] : [])))]);
const offen = ref<string>();
const aktuell = computed(() => (offen.value && seiten.value.includes(offen.value) ? offen.value : seiten.value[0]));
const sichtbar = computed(() => props.stellen.filter((s) => !s.seite || s.seite === aktuell.value));
</script>

<template>
  <section class="qa" :aria-label="`${name}: ${typ}`">
    <p class="qa-typ">
      <strong>{{ name }}</strong> · {{ typ }}
      <span v-if="adresse" class="qa-adresse">{{ adresseText }} {{ adresse }}</span>
    </p>
    <nav v-if="seiten.length > 1" class="qa-menue" :aria-label="typ">
      <button
        v-for="s in seiten"
        :key="s"
        type="button"
        class="qa-punkt"
        :class="{ 'qa-hier': aktuell === s }"
        :aria-current="aktuell === s ? 'page' : undefined"
        @click="offen = s"
      >
        {{ s }}
      </button>
    </nav>
    <component
      :is="waehlbar ? 'button' : 'div'"
      v-for="s in sichtbar"
      :key="s.rolle"
      class="qa-stelle"
      :class="{ 'qa-waehlbar': waehlbar, 'qa-werbung': s.werbung }"
      :type="waehlbar ? 'button' : undefined"
      @click="waehlbar && $emit('stelle', s.rolle)"
    >
      <span class="qa-name">{{ s.name }}</span>
      <span v-if="s.werbung" class="qa-anzeige">{{ werbungText }}</span>
      <span :class="{ 'qa-titel': s.rolle === 'kopf' }">{{ s.text }}</span>
      <span v-if="s.werbung" class="qa-anzeige">{{ kaufenText }}</span>
    </component>
  </section>
</template>

<style scoped>
.qa {
  border: 2px solid var(--page-border);
  border-radius: 0.5rem;
  padding: 0.5rem;
  margin: 0.75rem 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}
.qa-menue {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.qa-punkt {
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-surface);
  color: var(--page-text);
  font: inherit;
  cursor: pointer;
}
.qa-hier {
  border: 3px solid var(--page-accent);
  font-weight: 700;
}
.qa-typ {
  margin: 0;
}
.qa-adresse {
  display: block;
  font-family: monospace;
  font-size: 0.85rem;
  color: var(--page-muted);
  overflow-wrap: anywhere;
}
.qa-stelle {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.15rem;
  width: 100%;
  min-height: 2.75rem;
  text-align: left;
  font: inherit;
  padding: 0.3rem 0.5rem;
  border: 1px solid var(--page-border);
  border-radius: 0.3rem;
  background: var(--page-background);
  color: var(--page-text);
}
.qa-waehlbar {
  border: 2px dashed var(--page-accent);
  cursor: pointer;
}
.qa-werbung {
  background: var(--page-surface);
}
.qa-name {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--page-muted);
}
.qa-titel {
  font-size: 1.1rem;
  font-weight: 700;
}
.qa-anzeige {
  border: 2px solid currentColor;
  border-radius: 0.3rem;
  padding: 0 0.4rem;
  font-weight: 700;
  font-size: 0.8rem;
}
</style>
