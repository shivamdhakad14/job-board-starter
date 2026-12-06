import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addSaved, readSaved, removeSaved } from "../lib/saved.js";

test("saved job IDs persist, stay unique, and can be removed", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "job-board-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const path = join(dir, "saved.json");

  assert.deepEqual(await readSaved(path), []);
  assert.deepEqual(await addSaved(path, "j1"), ["j1"]);
  assert.deepEqual(await addSaved(path, "j1"), ["j1"]);
  assert.deepEqual(JSON.parse(await readFile(path, "utf8")), ["j1"]);
  assert.deepEqual(await readSaved(path), ["j1"]);
  assert.deepEqual(await removeSaved(path, "j1"), []);
  assert.deepEqual(await readSaved(path), []);
});
