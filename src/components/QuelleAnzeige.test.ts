// QuelleAnzeige zeigt nur an; ihre Daten kommen aus dem Quellenbaukasten (QuellenCheck.test.ts, Checkliste.test.ts).
import { expect, test } from "vite-plus/test";
import raw from "./QuelleAnzeige.vue?raw";

test("Stellen sind nur dann Knöpfe, wenn sie wählbar sind", () => {
  expect(raw).toContain("waehlbar ? 'button' : 'div'");
});
