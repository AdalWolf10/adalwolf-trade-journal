import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("overnight price follows the daily journal through editing and restores", async () => {
  const [app, api, trash, schema] = await Promise.all([
    read("app/journal/JournalApp.tsx"),
    read("app/api/daily-journals/route.ts"),
    read("app/api/trash/route.ts"),
    read("db/schema.ts"),
  ]);
  assert.ok(/aria-label="HTF Bias"[\s\S]*?aria-label="Overnight Price \(ONP\)"[\s\S]*?aria-label="ORM"/.test(app));
  assert.ok(app.includes("selectedDailyJournal.onp"));
  assert.ok(app.includes("onp: textValue(journal.onp)"));
  assert.ok(app.includes("onp: journal.onp"));
  assert.ok(/"HTF Bias",\s*"Overnight Price \(ONP\)",\s*"ORM",/.test(app));
  assert.ok(api.includes("onp: cleanText(payload.onp, 1000)"));
  assert.ok(trash.includes('onp: textField(journal, "onp", 1000)'));
  assert.ok(schema.includes('onp: text("onp").notNull().default("")'));
});
