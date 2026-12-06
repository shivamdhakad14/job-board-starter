import { readFile, writeFile } from "node:fs/promises";

export async function readSaved(path) {
  try {
    const value = JSON.parse(await readFile(path, "utf8"));
    return Array.isArray(value) ? value : [];
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

export async function addSaved(path, jobId) {
  const ids = await readSaved(path);
  if (!ids.includes(jobId)) {
    ids.push(jobId);
    await writeFile(path, `${JSON.stringify(ids, null, 2)}\n`);
  }
  return ids;
}

export async function removeSaved(path, jobId) {
  const ids = await readSaved(path);
  const updated = ids.filter((id) => id !== jobId);
  if (updated.length !== ids.length) await writeFile(path, `${JSON.stringify(updated, null, 2)}\n`);
  return updated;
}
